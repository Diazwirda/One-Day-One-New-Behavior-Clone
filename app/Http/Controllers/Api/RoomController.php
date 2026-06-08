<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use App\Models\RoomMember;
use App\Models\User;
use App\Services\BunnyStorageService;
use App\Services\RoomDatabaseService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class RoomController extends Controller
{
    public function __construct(
        private readonly RoomDatabaseService $roomDatabase,
        private readonly BunnyStorageService $bunnyStorage,
    )
    {
    }

    public function index(Request $request)
    {
        $memberships = RoomMember::query()
            ->with('room')
            ->where('user_id', $request->user()->id)
            ->latest('joined_at')
            ->get();

        return response()->json(
            $memberships
                ->map(fn (RoomMember $membership) => $this->roomPayload($membership->room, $membership))
                ->filter()
                ->values()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'invite_code_type' => ['required', Rule::in(['generated', 'manual'])],
            'invite_code_enabled' => ['sometimes', 'boolean'],
            'invite_code' => ['nullable', 'string', 'max:32'],
        ]);

        $inviteCodeType = $validated['invite_code_type'];
        $inviteCode = $this->normalizeInviteCode($validated['invite_code'] ?? null);
        if ($inviteCodeType === 'manual' && !$inviteCode) {
            return response()->json(['message' => 'Kode undangan manual wajib diisi.'], 422);
        }

        $photoPath = $request->hasFile('photo')
            ? $this->storeRoomPhoto($request->file('photo'))
            : null;

        $room = DB::transaction(function () use ($request, $validated, $inviteCodeType, $inviteCode, $photoPath) {
            $room = Room::create([
                'name' => trim($validated['name']),
                'slug' => $this->nextSlug($validated['name']),
                'description' => $this->nullableText($validated['description'] ?? null),
                'photo' => $photoPath,
                'created_by' => $request->user()->id,
                'invite_code_enabled' => (bool) ($validated['invite_code_enabled'] ?? true),
                'invite_code_type' => $inviteCodeType,
                'invite_code' => $inviteCodeType === 'manual'
                    ? $this->ensureUniqueInviteCode($inviteCode)
                    : $this->generateUniqueInviteCode(),
            ]);

            RoomMember::create([
                'room_id' => $room->id,
                'user_id' => $request->user()->id,
                'role' => 'admin',
                'joined_at' => now(),
            ]);

            return $this->roomDatabase->provision($room);
        });

        $membership = RoomMember::where('room_id', $room->id)
            ->where('user_id', $request->user()->id)
            ->first();

        return response()->json($this->roomPayload($room, $membership), 201);
    }

    public function join(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:32'],
        ]);

        $code = $this->normalizeInviteCode($validated['code']);
        $room = Room::query()
            ->where('invite_code_enabled', true)
            ->where('invite_code', $code)
            ->first();

        if (!$room) {
            return response()->json(['message' => 'Kode room tidak valid atau sedang nonaktif.'], 422);
        }

        $membership = RoomMember::firstOrCreate(
            [
                'room_id' => $room->id,
                'user_id' => $request->user()->id,
            ],
            [
                'role' => 'reporter',
                'joined_at' => now(),
            ]
        );

        return response()->json($this->roomPayload($room, $membership));
    }

    public function update(Request $request, Room $room)
    {
        $membership = RoomMember::query()
            ->where('room_id', $room->id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$membership || $membership->role !== 'admin') {
            return response()->json(['message' => 'Hanya admin room yang dapat mengubah pengaturan room.'], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'remove_photo' => ['sometimes', 'boolean'],
            'invite_code_type' => ['sometimes', Rule::in(['generated', 'manual'])],
            'invite_code_enabled' => ['sometimes', 'boolean'],
            'invite_code' => ['nullable', 'string', 'max:32'],
            'regenerate_invite_code' => ['sometimes', 'boolean'],
        ]);

        $inviteCodeType = $validated['invite_code_type'] ?? $room->invite_code_type;
        $inviteCode = $room->invite_code;

        if (!empty($validated['regenerate_invite_code']) && $inviteCodeType === 'generated') {
            $inviteCode = $this->generateUniqueInviteCode($room->id);
        } elseif ($inviteCodeType === 'manual') {
            $manualCode = $this->normalizeInviteCode($validated['invite_code'] ?? null);
            if (!$manualCode) {
                return response()->json(['message' => 'Kode undangan manual wajib diisi.'], 422);
            }
            $inviteCode = $this->ensureUniqueInviteCode($manualCode, $room->id);
        } elseif (array_key_exists('invite_code_type', $validated) && $inviteCodeType === 'generated' && !$inviteCode) {
            $inviteCode = $this->generateUniqueInviteCode($room->id);
        }

        if (array_key_exists('name', $validated)) {
            $room->name = trim($validated['name']);
        }

        if (array_key_exists('description', $validated)) {
            $room->description = $this->nullableText($validated['description']);
        }

        if (!empty($validated['remove_photo'])) {
            $this->deleteRoomPhoto($room->photo);
            $room->photo = null;
        }

        if ($request->hasFile('photo')) {
            $this->deleteRoomPhoto($room->photo);
            $room->photo = $this->storeRoomPhoto($request->file('photo'));
        }

        if (array_key_exists('invite_code_enabled', $validated)) {
            $room->invite_code_enabled = (bool) $validated['invite_code_enabled'];
        }

        if (array_key_exists('invite_code_type', $validated) || array_key_exists('invite_code', $validated) || !empty($validated['regenerate_invite_code'])) {
            $room->invite_code_type = $inviteCodeType;
            $room->invite_code = $inviteCode;
        }

        $room->save();

        if (!$room->database_path) {
            $this->roomDatabase->provision($room);
        } else {
            $this->roomDatabase->syncMetadata($room);
        }

        return response()->json($this->roomPayload($room->fresh(), $membership));
    }

    public function destroy(Request $request, Room $room)
    {
        $membership = RoomMember::query()
            ->where('room_id', $room->id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$membership || $membership->role !== 'admin') {
            return response()->json(['message' => 'Hanya admin room yang dapat menghapus room.'], 403);
        }

        $databasePath = $room->database_path;
        $photo = $room->photo;

        DB::transaction(function () use ($room) {
            RoomMember::where('room_id', $room->id)->delete();
            $room->delete();
        });

        $this->deleteRoomPhoto($photo);

        $this->deleteRoomDatabaseFile($databasePath);

        return response()->json(['message' => 'Room berhasil dihapus.']);
    }

    public function addAdmin(Request $request, Room $room)
    {
        $membership = RoomMember::query()
            ->where('room_id', $room->id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$membership || $membership->role !== 'admin') {
            return response()->json(['message' => 'Hanya admin room yang dapat menambahkan admin.'], 403);
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $user = User::where('email', strtolower(trim($validated['email'])))->first();
        if (!$user) {
            return response()->json(['message' => 'User dengan email tersebut belum terdaftar.'], 404);
        }

        $targetMembership = RoomMember::firstOrNew([
            'room_id' => $room->id,
            'user_id' => $user->id,
        ]);
        $targetMembership->role = 'admin';
        $targetMembership->joined_at ??= now();
        $targetMembership->save();

        $requesterMembership = RoomMember::where('room_id', $room->id)
            ->where('user_id', $request->user()->id)
            ->first();

        return response()->json($this->roomPayload($room->fresh(), $requesterMembership));
    }

    private function roomPayload(?Room $room, ?RoomMember $membership): ?array
    {
        if (!$room || !$membership) {
            return null;
        }

        return [
            'id' => $room->id,
            'name' => $room->name,
            'slug' => $room->slug,
            'description' => $room->description,
            'photo' => $room->photo,
            'invite_code' => $room->invite_code,
            'invite_code_enabled' => (bool) $room->invite_code_enabled,
            'invite_code_type' => $room->invite_code_type,
            'database_name' => $room->database_name,
            'database_path' => $room->database_path,
            'membership_role' => $membership->role,
            'can_manage' => $membership->role === 'admin',
            'admins' => $room->members()
                ->with('user:id,name,email,department,photo')
                ->where('role', 'admin')
                ->get()
                ->map(fn (RoomMember $member) => [
                    'id' => $member->user?->id,
                    'name' => $member->user?->name,
                    'email' => $member->user?->email,
                    'department' => $member->user?->department,
                    'photo' => $member->user?->photo,
                    'joined_at' => $member->joined_at,
                ])
                ->filter(fn (array $admin) => !empty($admin['id']))
                ->values(),
            'joined_at' => $membership->joined_at,
            'created_at' => $room->created_at,
        ];
    }

    private function nextSlug(string $name): string
    {
        $base = Str::slug($name);
        $base = $base !== '' ? $base : 'room';
        $slug = $base;
        $counter = 2;

        while (Room::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function generateUniqueInviteCode(?int $ignoreRoomId = null): string
    {
        do {
            $code = strtoupper(Str::random(8));
        } while (
            Room::query()
                ->when($ignoreRoomId, fn ($query) => $query->where('id', '!=', $ignoreRoomId))
                ->where('invite_code', $code)
                ->exists()
        );

        return $code;
    }

    private function ensureUniqueInviteCode(?string $code, ?int $ignoreRoomId = null): string
    {
        $code = $this->normalizeInviteCode($code);
        if (!$code) {
            return $this->generateUniqueInviteCode($ignoreRoomId);
        }

        $exists = Room::query()
            ->when($ignoreRoomId, fn ($query) => $query->where('id', '!=', $ignoreRoomId))
            ->where('invite_code', $code)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'invite_code' => 'Kode undangan sudah dipakai room lain.',
            ]);
        }

        return $code;
    }

    private function normalizeInviteCode(?string $value): ?string
    {
        $code = strtoupper(trim((string) $value));
        $code = preg_replace('/[^A-Z0-9\-]/', '', $code) ?? '';

        return $code === '' ? null : $code;
    }

    private function nullableText(?string $value): ?string
    {
        $text = trim((string) $value);
        return $text === '' ? null : $text;
    }

    private function storeRoomPhoto($photoFile): string
    {
        return $this->bunnyStorage->isEnabled()
            ? $this->bunnyStorage->upload($photoFile, 'rooms')
            : $photoFile->store('rooms', 'public');
    }

    private function deleteRoomPhoto(?string $currentPhoto): void
    {
        $currentPhoto = trim((string) $currentPhoto);
        if ($currentPhoto === '') {
            return;
        }

        if (preg_match('#^https?://#i', $currentPhoto)) {
            $this->bunnyStorage->deleteByPublicUrl($currentPhoto);
            return;
        }

        $normalized = str_replace('\\', '/', ltrim($currentPhoto, '/'));
        $normalized = preg_replace('#^(?:public|storage)/#i', '', $normalized) ?? '';

        if ($normalized !== '') {
            Storage::disk('public')->delete($normalized);
        }
    }

    private function deleteRoomDatabaseFile(?string $databasePath): void
    {
        $databasePath = trim((string) $databasePath);
        if ($databasePath === '') {
            return;
        }

        $roomsDir = realpath(database_path('rooms'));
        if ($roomsDir === false) {
            return;
        }

        $resolved = realpath($databasePath);
        if ($resolved === false) {
            return;
        }

        $roomsDir = rtrim($roomsDir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        if (!str_starts_with($resolved, $roomsDir)) {
            return;
        }

        if (File::exists($resolved)) {
            File::delete($resolved);
        }
    }
}
