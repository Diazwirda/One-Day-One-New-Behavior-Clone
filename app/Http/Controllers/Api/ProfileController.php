<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PointLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();
        $points = $this->pointsByUserId($user->id);
        $rank = $this->rankByPoints($points);
        $totalReports = $user->reportedViolations()->count();
        $reportsToday = $user->reportedViolations()->whereDate('created_at', now()->toDateString())->count();

        return response()->json([
            'profile' => $user,
            'stats' => [
                'total_reports' => $totalReports,
                'points' => $points,
                'rank' => $rank,
                'streak_days' => $this->streakDays($user->id),
                'reports_today' => $reportsToday,
            ],
            'history' => $user->reportedViolations()->with(['rule:id,name', 'violator:id,name,department,photo'])->latest()->get(),
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'age' => ['nullable', 'integer', 'between:17,90'],
            'department' => ['nullable', 'string', 'max:120'],
            'position' => ['nullable', 'string', 'max:120'],
        ]);

        $request->user()->update($validated);

        return response()->json($request->user()->fresh());
    }

    public function updatePhoto(Request $request)
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $path = $request->file('photo')->store('profiles', 'public');
        $request->user()->update(['photo' => $path]);

        return response()->json($request->user()->fresh());
    }

    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'current_password.required' => 'Password saat ini wajib diisi.',
            'password.required' => 'Password baru wajib diisi.',
            'password.min' => 'Password baru minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi password baru tidak cocok.',
        ]);

        $user = $request->user();
        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json(['message' => 'Password saat ini tidak sesuai.'], 422);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json(['message' => 'Password berhasil diperbarui.']);
    }

    private function streakDays(int $userId): int
    {
        $days = PointLog::where('user_id', $userId)
            ->join('violations', 'violations.id', '=', 'points_log.violation_id')
            ->where('violations.status', 'verified')
            ->selectRaw('DATE(points_log.created_at) as day')
            ->groupBy('day')
            ->orderByDesc('day')
            ->pluck('day')
            ->map(fn ($day) => Carbon::parse($day)->toDateString())
            ->values()
            ->all();

        if (empty($days) || $days[0] !== now()->toDateString()) {
            return 0;
        }

        $streak = 1;
        $cursor = Carbon::parse($days[0]);

        for ($i = 1; $i < count($days); $i++) {
            $expected = $cursor->copy()->subDay()->toDateString();
            if ($days[$i] !== $expected) {
                break;
            }

            $streak++;
            $cursor = Carbon::parse($days[$i]);
        }

        return $streak;
    }

    private function pointsByUserId(int $userId): int
    {
        return (int) PointLog::query()
            ->join('violations', 'violations.id', '=', 'points_log.violation_id')
            ->where('violations.status', 'verified')
            ->where('points_log.user_id', $userId)
            ->sum('points_log.points');
    }

    private function rankByPoints(int $points): int
    {
        $scores = DB::table('users')
            ->where('users.role', '!=', 'admin')
            ->leftJoin('points_log as pl', 'users.id', '=', 'pl.user_id')
            ->leftJoin('violations as v', function ($join) {
                $join->on('pl.violation_id', '=', 'v.id')
                    ->where('v.status', '=', 'verified');
            })
            ->selectRaw('users.id, COALESCE(SUM(CASE WHEN v.id IS NOT NULL THEN pl.points ELSE 0 END), 0) as total_points')
            ->groupBy('users.id');

        return DB::query()
            ->fromSub($scores, 'scores')
            ->where('scores.total_points', '>', $points)
            ->count() + 1;
    }
}
