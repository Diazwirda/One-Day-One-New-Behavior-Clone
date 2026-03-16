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
        $roomId = $this->roomId($request);
        $department = $request->query('department', 'all');
        $limit = (int) $request->query('limit', 0);
        $perPage = (int) $request->query('per_page', 10);
        $sort = strtolower((string) $request->query('sort', 'desc'));
        $sortDirection = $sort === 'asc' ? 'asc' : 'desc';
        if ($perPage < 1) {
            $perPage = 10;
        }
        if ($perPage > 50) {
            $perPage = 50;
        }

        [$start, $end] = $this->periodRange($request);

        $query = DB::table('users')
            ->join('room_members as rm', function ($join) use ($roomId) {
                $join->on('users.id', '=', 'rm.user_id')
                    ->where('rm.room_id', '=', $roomId)
                    ->where('rm.role', '!=', 'admin');
            })
            ->leftJoin('points_log as pl', function ($join) use ($start, $end) {
                $join->on('users.id', '=', 'pl.user_id');
                if ($start && $end) {
                    $join->whereBetween('pl.created_at', [$start, $end]);
                }
            })
            ->leftJoin('violations as v', function ($join) use ($roomId) {
                $join->on('pl.violation_id', '=', 'v.id')
                    ->where('v.status', '=', 'verified')
                    ->where('v.room_id', '=', $roomId);
            });

        if ($department !== 'all') {
            $query->where('users.department', $department);
        }

        $query->select([
            'users.id',
            'users.name',
            'users.email',
            'users.age',
            'users.department',
            'users.position',
            'users.photo',
            DB::raw('COALESCE(SUM(CASE WHEN v.id IS NOT NULL THEN pl.points ELSE 0 END), 0) as total_points'),
        ])
            ->groupBy('users.id', 'users.name', 'users.email', 'users.age', 'users.department', 'users.position', 'users.photo')
            ->orderBy('total_points', $sortDirection)
            ->orderBy('users.name');

        if ($limit > 0) {
            $query->limit($limit);
            return response()->json($this->rankRows($query->get()));
        }

        $leaders = $query->paginate($perPage);
        $offset = ($leaders->currentPage() - 1) * $leaders->perPage();
        $ranked = $this->rankRows(collect($leaders->items()), $offset)->values();

        return response()->json([
            'data' => $ranked,
            'current_page' => $leaders->currentPage(),
            'last_page' => $leaders->lastPage(),
            'per_page' => $leaders->perPage(),
            'total' => $leaders->total(),
        ]);
    }

    public function stats()
    {
        $roomId = $this->roomId(request());

        return response()->json([
            'reports_today' => Violation::where('room_id', $roomId)->whereDate('created_at', now()->toDateString())->count(),
            'reports_this_week' => Violation::where('room_id', $roomId)->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'total_violation' => Violation::where('room_id', $roomId)->count(),
            'total_points_log' => PointLog::query()
                ->join('violations', 'violations.id', '=', 'points_log.violation_id')
                ->where('violations.room_id', $roomId)
                ->count(),
            'departments' => ['HR', 'Marketing', 'Teknologi dan Produk', 'FAT'],
        ]);
    }

    private function roomId(Request $request): int
    {
        return (int) $request->attributes->get('room')->id;
    }

    private function periodRange(Request $request): array
    {
        $period = $request->query('period', 'all-time');
        $now = Carbon::now();

        if ($period === 'daily') {
            $date = $this->safeCreateDate($request->query('date'), $now->copy()->startOfDay());
            return [$date->copy()->startOfDay(), $date->copy()->endOfDay()];
        }

        if ($period === 'weekly') {
            $year = $this->normalizeYear((int) $request->query('year', $now->year), $now->year);
            $month = $this->normalizeMonth((int) $request->query('month', $now->month), $now->month);
            $monthStart = Carbon::create($year, $month, 1)->startOfDay();
            $daysInMonth = $monthStart->daysInMonth;
            $maxWeek = (int) ceil($daysInMonth / 7);
            $requestedWeek = (int) $request->query('week', 1);
            $week = max(1, min($requestedWeek, $maxWeek));

            $startDay = (($week - 1) * 7) + 1;
            $endDay = min($startDay + 6, $daysInMonth);

            $start = Carbon::create($year, $month, $startDay)->startOfDay();
            $end = Carbon::create($year, $month, $endDay)->endOfDay();
            return [$start, $end];
        }

        if ($period === 'monthly') {
            [$month, $year] = $this->monthYearFromQuery($request, $now);
            $monthStart = Carbon::create($year, $month, 1);
            return [$monthStart->copy()->startOfMonth(), $monthStart->copy()->endOfMonth()];
        }

        if ($period === 'yearly') {
            $year = $this->normalizeYear((int) $request->query('year', $now->year), $now->year);
            $yearStart = Carbon::create($year, 1, 1);
            return [$yearStart->copy()->startOfYear(), $yearStart->copy()->endOfYear()];
        }

        return [null, null];
    }

    private function safeCreateDate(?string $input, Carbon $fallback): Carbon
    {
        if (!$input) {
            return $fallback;
        }

        try {
            return Carbon::createFromFormat('Y-m-d', $input)->startOfDay();
        } catch (\Throwable) {
            return $fallback;
        }
    }

    private function monthYearFromQuery(Request $request, Carbon $now): array
    {
        $monthParam = (string) $request->query('month', '');
        if (preg_match('/^\d{4}-\d{2}$/', $monthParam) === 1) {
            [$yearText, $monthText] = explode('-', $monthParam);
            return [
                $this->normalizeMonth((int) $monthText, $now->month),
                $this->normalizeYear((int) $yearText, $now->year),
            ];
        }

        return [
            $this->normalizeMonth((int) $request->query('month', $now->month), $now->month),
            $this->normalizeYear((int) $request->query('year', $now->year), $now->year),
        ];
    }

    private function normalizeMonth(int $value, int $fallback): int
    {
        if ($value < 1 || $value > 12) {
            return $fallback;
        }

        return $value;
    }

    private function normalizeYear(int $value, int $fallback): int
    {
        if ($value < 2000 || $value > 2100) {
            return $fallback;
        }

        return $value;
    }

    private function rankRows($rows, int $offset = 0)
    {
        return collect($rows)->values()->map(function ($user, $index) use ($offset) {
            $rank = $offset + $index + 1;
            $badge = match ($rank) {
                1 => 'gold',
                2 => 'silver',
                3 => 'bronze',
                default => null,
            };

            return [
                ...((array) $user),
                'rank' => $rank,
                'badge' => $badge,
            ];
        });
    }
}
