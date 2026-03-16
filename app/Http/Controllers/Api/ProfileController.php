<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PointLog;
use App\Models\User;
use App\Services\BunnyStorageService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function __construct(private readonly BunnyStorageService $bunnyStorage)
    {
    }

    public function show(Request $request)
    {
        $user = $request->user();
        $roomId = $this->roomId($request);
        $points = $this->pointsByUserId($user->id, $roomId);
        $rank = $this->rankByPoints($points, $roomId);
        $totalReports = $user->reportedViolations()->where('room_id', $roomId)->count();
        $reportsToday = $user->reportedViolations()->where('room_id', $roomId)->whereDate('created_at', now()->toDateString())->count();

        return response()->json([
            'profile' => $user,
            'stats' => [
                'total_reports' => $totalReports,
                'points' => $points,
                'rank' => $rank,
                'streak_days' => $this->streakDays($user->id, $roomId),
                'reports_today' => $reportsToday,
            ],
            'history' => $user->reportedViolations()
                ->where('room_id', $roomId)
                ->with(['rule:id,name', 'violator:id,name,department,photo'])
                ->latest()
                ->get(),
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

        $photoFile = $request->file('photo');
        $path = $this->bunnyStorage->isEnabled()
            ? $this->bunnyStorage->upload($photoFile, 'profiles')
            : $photoFile->store('profiles', 'public');

        $request->user()->update(['photo' => $path]);

        return response()->json($request->user()->fresh());
    }

    public function deletePhoto(Request $request)
    {
        $user = $request->user();
        $currentPhoto = trim((string) ($user->photo ?? ''));

        if ($currentPhoto !== '') {
            if (preg_match('#^https?://#i', $currentPhoto)) {
                $this->bunnyStorage->deleteByPublicUrl($currentPhoto);
            } else {
                $normalized = str_replace('\\', '/', ltrim($currentPhoto, '/'));
                $normalized = preg_replace('#^(?:public|storage)/#i', '', $normalized) ?? '';

                if ($normalized !== '') {
                    Storage::disk('public')->delete($normalized);
                }
            }
        }

        $user->update([
            'photo' => null,
        ]);

        return response()->json($user->fresh());
    }

    private function streakDays(int $userId, int $roomId): int
    {
        $days = PointLog::where('user_id', $userId)
            ->join('violations', 'violations.id', '=', 'points_log.violation_id')
            ->where('violations.status', 'verified')
            ->where('violations.room_id', $roomId)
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

    private function pointsByUserId(int $userId, int $roomId): int
    {
        return (int) PointLog::query()
            ->join('violations', 'violations.id', '=', 'points_log.violation_id')
            ->where('violations.status', 'verified')
            ->where('violations.room_id', $roomId)
            ->where('points_log.user_id', $userId)
            ->sum('points_log.points');
    }

    private function rankByPoints(int $points, int $roomId): int
    {
        $scores = DB::table('users')
            ->join('room_members as rm', function ($join) use ($roomId) {
                $join->on('users.id', '=', 'rm.user_id')
                    ->where('rm.room_id', '=', $roomId)
                    ->where('rm.role', '!=', 'admin');
            })
            ->leftJoin('points_log as pl', 'users.id', '=', 'pl.user_id')
            ->leftJoin('violations as v', function ($join) use ($roomId) {
                $join->on('pl.violation_id', '=', 'v.id')
                    ->where('v.status', '=', 'verified')
                    ->where('v.room_id', '=', $roomId);
            })
            ->selectRaw('users.id, COALESCE(SUM(CASE WHEN v.id IS NOT NULL THEN pl.points ELSE 0 END), 0) as total_points')
            ->groupBy('users.id');

        return DB::query()
            ->fromSub($scores, 'scores')
            ->where('scores.total_points', '>', $points)
            ->count() + 1;
    }

    private function roomId(Request $request): int
    {
        return (int) $request->attributes->get('room')->id;
    }
}
