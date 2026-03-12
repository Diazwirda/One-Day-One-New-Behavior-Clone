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

        $query = Rule::orderBy('id');
        $user = $request->user();

        if (!$user || $user->role !== 'admin') {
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

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:120'],
            'admin_only' => ['sometimes', 'boolean'],
        ]);

        return response()->json(Rule::create($validated), 201);
    }

    public function update(Request $request, Rule $rule)
    {
        $this->purgeExpiredDeletedRules();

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
        $rule->delete();

        return response()->json([
            'message' => 'Rule dipindahkan ke arsip. Rule dapat dikembalikan jika belum lebih dari 30 hari.',
            'restore_until' => now()->addDays(30)->toDateTimeString(),
        ]);
    }

    public function deleted(Request $request)
    {
        $this->purgeExpiredDeletedRules();

        $query = Rule::onlyTrashed()->orderByDesc('deleted_at');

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

        $rule = Rule::onlyTrashed()->findOrFail($id);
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
