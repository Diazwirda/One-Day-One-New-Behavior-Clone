<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PointLog;
use App\Models\User;
use App\Models\Violation;
use App\Services\BunnyStorageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ViolationController extends Controller
{
    private const MAX_PHOTO_SIZE_KB = 5120;

    public function __construct(private readonly BunnyStorageService $bunnyStorage)
    {
    }

    public function users()
    {
        $room = request()->attributes->get('room');

        return User::query()
            ->join('room_members', 'room_members.user_id', '=', 'users.id')
            ->where('room_members.room_id', $room->id)
            ->where('room_members.role', '!=', 'admin')
            ->select('users.id', 'users.name', 'users.department', 'users.photo')
            ->orderBy('users.name')
            ->get();
    }

    public function index()
    {
        $room = request()->attributes->get('room');

        return Violation::with(['rule:id,name', 'reporter:id,name,department,photo', 'violator:id,name,department,photo'])
            ->where('room_id', $room->id)
            ->latest()
            ->get()
            ->each->append('violators');
    }

    public function myReports(Request $request)
    {
        $room = $request->attributes->get('room');

        return Violation::with(['rule:id,name', 'violator:id,name,department,photo'])
            ->where('room_id', $room->id)
            ->where('reporter_id', $request->user()->id)
            ->latest()
            ->get()
            ->each->append('violators');
    }

    public function store(Request $request)
    {
        $room = $request->attributes->get('room');
        $validated = $request->validate([
            'rule_id' => ['required', Rule::exists('rules', 'id')->where(fn ($query) => $query->where('room_id', $room->id)->whereNull('deleted_at'))],
            'violator_ids' => ['required', 'array', 'min:1'],
            'violator_ids.*' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('room_members', 'user_id')->where(fn ($query) => $query->where('room_id', $room->id)->where('role', '!=', 'admin')),
            ],
            'description' => ['nullable', 'string', 'max:1200'],
            'photos' => ['required', 'array', 'min:1', 'max:3'],
            'photos.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:' . self::MAX_PHOTO_SIZE_KB],
        ], [
            'rule_id.required' => 'Pilih jenis lupa terlebih dahulu.',
            'violator_ids.required' => 'Pilih minimal satu teman terlebih dahulu.',
            'violator_ids.min' => 'Pilih minimal satu teman terlebih dahulu.',
            'violator_ids.*.exists' => 'User admin tidak bisa dipilih untuk dilaporkan.',
            'photos.required' => 'Foto wajib diisi sebelum kirim spotting.',
            'photos.min' => 'Foto wajib diisi sebelum kirim spotting.',
            'photos.*.max' => 'Ukuran foto maksimal 5 MB per file.',
        ]);

        $photoPaths = [];
        if ($request->hasFile('photos')) {
            foreach ($request->file('photos') as $photo) {
                $photoPaths[] = $this->bunnyStorage->isEnabled()
                    ? $this->bunnyStorage->upload($photo, 'violations')
                    : $photo->store('violations', 'public');
            }
        }

        $violatorIds = array_values(array_unique(array_map('intval', $validated['violator_ids'])));

        $violation = Violation::create([
            ...$validated,
            'room_id' => $room->id,
            'violator_id' => $violatorIds[0],
            'violator_ids' => $violatorIds,
            'photos' => $photoPaths,
            'reporter_id' => $request->user()->id,
            'status' => 'pending',
            'incident_at' => now(),
        ]);

        return response()->json(
            $violation->load(['rule:id,name', 'reporter:id,name,department,photo', 'violator:id,name,department,photo'])->append('violators'),
            201
        );
    }

    public function updateStatus(Request $request, Violation $violation)
    {
        $this->ensureRoomViolation($request, $violation);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['verified', 'rejected'])],
            'reject_reason' => [
                Rule::requiredIf(fn () => $request->input('status') === 'rejected'),
                'nullable',
                'string',
                'max:1000',
            ],
        ], [
            'reject_reason.required' => 'Alasan reject wajib diisi saat laporan ditolak.',
        ]);

        $currentStatus = $violation->status;
        $nextStatus = $validated['status'];
        $rejectReason = $nextStatus === 'rejected'
            ? trim((string) ($validated['reject_reason'] ?? ''))
            : null;

        if ($currentStatus !== $nextStatus || $violation->reject_reason !== $rejectReason) {
            DB::transaction(function () use ($violation, $nextStatus, $rejectReason) {
                $violation->update([
                    'status' => $nextStatus,
                    'reject_reason' => $rejectReason,
                ]);

                // Reset logs for this report to avoid duplicate/legacy point records.
                PointLog::where('violation_id', $violation->id)->delete();

                if ($nextStatus === 'verified') {
                    PointLog::create([
                        'user_id' => $violation->reporter_id,
                        'violation_id' => $violation->id,
                        'points' => 1,
                    ]);

                    foreach ($this->violatorIds($violation) as $violatorId) {
                        PointLog::create([
                            'user_id' => $violatorId,
                            'violation_id' => $violation->id,
                            'points' => -1,
                        ]);
                    }
                }

                $this->syncUserPoints([$violation->reporter_id, ...$this->violatorIds($violation)]);
            });
        }

        return response()->json($violation->fresh(['rule:id,name', 'reporter:id,name,department,photo', 'violator:id,name,department,photo'])->append('violators'));
    }

    private function violatorIds(Violation $violation): array
    {
        $ids = $violation->violator_ids ?: [$violation->violator_id];

        return array_values(array_unique(array_filter(array_map('intval', $ids))));
    }

    private function ensureRoomViolation(Request $request, Violation $violation): void
    {
        $room = $request->attributes->get('room');

        if ((int) $violation->room_id !== (int) $room->id) {
            abort(404);
        }
    }

    private function syncUserPoints(array $userIds): void
    {
        $userIds = array_values(array_unique(array_filter($userIds)));
        if (empty($userIds)) {
            return;
        }

        $totals = PointLog::query()
            ->selectRaw('points_log.user_id, COALESCE(SUM(points_log.points), 0) as total_points')
            ->join('violations', 'violations.id', '=', 'points_log.violation_id')
            ->where('violations.status', 'verified')
            ->whereIn('points_log.user_id', $userIds)
            ->groupBy('points_log.user_id')
            ->pluck('total_points', 'user_id');

        foreach ($userIds as $userId) {
            User::whereKey($userId)->update([
                'points' => (int) ($totals[$userId] ?? 0),
            ]);
        }
    }
}
