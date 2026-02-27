<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PointLog;
use App\Models\Violation;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function leaderboard(Request $request)
    {
        $period = $request->query('period', 'all-time');
        $department = $request->query('department', 'all');
        $limit = (int) $request->query('limit', 0);
        [$start, $end] = $this->periodRange($period);

        $query = DB::table('users')
            ->where('users.role', '!=', 'admin')
            ->leftJoin('points_log as pl', function ($join) use ($start, $end) {
                $join->on('users.id', '=', 'pl.user_id');
                if ($start && $end) {
                    $join->whereBetween('pl.created_at', [$start, $end]);
                }
            })
            ->leftJoin('violations as v', function ($join) {
                $join->on('pl.violation_id', '=', 'v.id')
                    ->where('v.status', '=', 'verified');
            });

        if ($department !== 'all') {
            $query->where('users.department', $department);
        }

        $query->select([
            'users.id',
            'users.name',
            'users.department',
            'users.photo',
            DB::raw('COALESCE(SUM(CASE WHEN v.id IS NOT NULL THEN pl.points ELSE 0 END), 0) as total_points'),
        ])
            ->groupBy('users.id', 'users.name', 'users.department', 'users.photo')
            ->orderByDesc('total_points')
            ->orderBy('users.name');

        if ($limit > 0) {
            $query->limit($limit);
        }

        $leaders = $query->get();

        $ranked = $leaders->values()->map(function ($user, $index) {
            $badge = match ($index) {
                0 => 'gold',
                1 => 'silver',
                2 => 'bronze',
                default => null,
            };

            return [
                ...((array) $user),
                'rank' => $index + 1,
                'badge' => $badge,
            ];
        });

        return response()->json($ranked);
    }

    public function stats()
    {
        return response()->json([
            'reports_today' => Violation::whereDate('created_at', now()->toDateString())->count(),
            'reports_this_week' => Violation::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'total_violation' => Violation::count(),
            'total_points_log' => PointLog::count(),
            'departments' => ['HR', 'Marketing', 'Teknologi dan Produk', 'FAT'],
        ]);
    }

    private function periodRange(string $period): array
    {
        $now = Carbon::now();

        return match ($period) {
            'daily' => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
            'weekly' => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()],
            'monthly' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            default => [null, null],
        };
    }
}
