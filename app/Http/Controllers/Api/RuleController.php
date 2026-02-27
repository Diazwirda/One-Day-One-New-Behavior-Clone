<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rule;
use Illuminate\Http\Request;

class RuleController extends Controller
{
    public function index()
    {
        $this->purgeExpiredDeletedRules();

        return Rule::orderBy('id')->get();
    }

    public function store(Request $request)
    {
        $this->purgeExpiredDeletedRules();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:120'],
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

    public function deleted()
    {
        $this->purgeExpiredDeletedRules();

        return Rule::onlyTrashed()
            ->orderByDesc('deleted_at')
            ->get()
            ->map(function (Rule $rule) {
                $daysLeft = max(0, 30 - $rule->deleted_at->diffInDays(now()));

                return [
                    'id' => $rule->id,
                    'name' => $rule->name,
                    'description' => $rule->description,
                    'category' => $rule->category,
                    'deleted_at' => $rule->deleted_at,
                    'days_left' => $daysLeft,
                    'purge_at' => $rule->deleted_at->copy()->addDays(30),
                ];
            })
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
}
