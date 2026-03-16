<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rule;
use Illuminate\Http\Request;

class RuleController extends Controller
{
    public function index(Request $request)
    {
        $this->purgeExpiredDeletedRules();
        $roomId = $this->roomId($request);

        $query = Rule::where('room_id', $roomId)->orderBy('id');
        $membership = $request->attributes->get('room_membership');

        if (!$membership || $membership->role !== 'admin') {
            $query->where('admin_only', false);
        }

        if ($request->boolean('paginate')) {
            $perPage = min(100, max(1, (int) $request->query('per_page', 10)));
            $page = max(1, (int) $request->query('page', 1));

            return $query->paginate($perPage, ['*'], 'page', $page);
        }

        return $query->get();
    }

    public function store(Request $request)
    {
        $this->purgeExpiredDeletedRules();
        $roomId = $this->roomId($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:120'],
            'admin_only' => ['sometimes', 'boolean'],
        ]);

        return response()->json(Rule::create([
            ...$validated,
            'room_id' => $roomId,
        ]), 201);
    }

    public function update(Request $request, Rule $rule)
    {
        $this->purgeExpiredDeletedRules();
        $this->ensureRoomRule($request, $rule);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:120'],
            'admin_only' => ['sometimes', 'boolean'],
        ]);

        $rule->update($validated);

        return response()->json($rule);
    }

    public function destroy(Rule $rule)
    {
        $this->purgeExpiredDeletedRules();
        $this->ensureRoomRule(request(), $rule);
        $rule->delete();

        return response()->json([
            'message' => 'Rule dipindahkan ke arsip. Rule dapat dikembalikan jika belum lebih dari 30 hari.',
            'restore_until' => now()->addDays(30)->toDateTimeString(),
        ]);
    }

    public function deleted(Request $request)
    {
        $this->purgeExpiredDeletedRules();
        $roomId = $this->roomId($request);

        $query = Rule::onlyTrashed()
            ->where('room_id', $roomId)
            ->orderByDesc('deleted_at');

        if ($request->boolean('paginate')) {
            $perPage = min(100, max(1, (int) $request->query('per_page', 10)));
            $page = max(1, (int) $request->query('page', 1));

            $paginator = $query->paginate($perPage, ['*'], 'page', $page);
            $paginator->setCollection(
                $paginator->getCollection()->map(fn (Rule $rule) => $this->formatDeletedRule($rule))
            );

            return $paginator;
        }

        return $query
            ->get()
            ->map(fn (Rule $rule) => $this->formatDeletedRule($rule))
            ->values();
    }

    public function restore(int $id)
    {
        $this->purgeExpiredDeletedRules();
        $roomId = $this->roomId(request());

        $rule = Rule::onlyTrashed()
            ->where('room_id', $roomId)
            ->findOrFail($id);
        $rule->restore();

        return response()->json([
            'message' => 'Rule berhasil dipulihkan.',
            'rule' => $rule,
        ]);
    }

    private function purgeExpiredDeletedRules(): void
    {
        Rule::onlyTrashed()
            ->where('deleted_at', '<=', now()->subDays(30))
            ->forceDelete();
    }

    private function roomId(Request $request): int
    {
        return (int) $request->attributes->get('room')->id;
    }

    private function ensureRoomRule(Request $request, Rule $rule): void
    {
        if ((int) $rule->room_id !== $this->roomId($request)) {
            abort(404);
        }
    }

    private function formatDeletedRule(Rule $rule): array
    {
        $daysLeft = max(0, 30 - $rule->deleted_at->diffInDays(now()));

        return [
            'id' => $rule->id,
            'name' => $rule->name,
            'description' => $rule->description,
            'category' => $rule->category,
            'admin_only' => (bool) $rule->admin_only,
            'deleted_at' => $rule->deleted_at,
            'days_left' => $daysLeft,
            'purge_at' => $rule->deleted_at->copy()->addDays(30),
        ];
    }
}
