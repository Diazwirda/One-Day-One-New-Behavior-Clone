<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PointLog;
use App\Models\Rule as RuleModel;
use App\Models\User;
use App\Models\Violation;
use App\Services\BunnyStorageService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    private const MANUAL_POINT_RULE_NAME = '[SYSTEM] Penyesuaian Poin Manual';
    private const MANUAL_POINT_RULE_DESCRIPTION = 'Poin ditambahkan ke admin';

    public function __construct(private readonly BunnyStorageService $bunnyStorage)
    {
    }

    public function users(Request $request)
    {
        $roomId = $this->roomId($request);
        $query = DB::table('users')
            ->join('room_members as rm', function ($join) use ($roomId) {
                $join->on('users.id', '=', 'rm.user_id')
                    ->where('rm.room_id', '=', $roomId);
            })
            ->leftJoin('points_log as pl', 'users.id', '=', 'pl.user_id')
            ->leftJoin('violations as v', function ($join) use ($roomId) {
                $join->on('pl.violation_id', '=', 'v.id')
                    ->where('v.status', '=', 'verified')
                    ->where('v.room_id', '=', $roomId);
            })
            ->select([
                'users.id',
                'users.name',
                'users.email',
                'users.age',
                'users.department',
                'users.position',
                'users.photo',
                'rm.role',
                'users.created_at',
                DB::raw('COALESCE(SUM(CASE WHEN v.id IS NOT NULL THEN pl.points ELSE 0 END), 0) as points'),
            ])
            ->groupBy(
                'users.id',
                'users.name',
                'users.email',
                'users.age',
                'users.department',
                'users.position',
                'users.photo',
                'rm.role',
                'users.created_at'
            )
            ->orderByDesc('points')
            ->orderBy('users.name');

        if ($request->boolean('paginate')) {
            $perPage = min(100, max(1, (int) $request->query('per_page', 10)));
            $page = max(1, (int) $request->query('page', 1));

            return $query->paginate($perPage, ['*'], 'page', $page);
        }

        return $query->get();
    }

    public function updateUser(Request $request, User $user)
    {
        $this->ensureRoomMember($request, $user->id);
        $validated = $request->validate([
            'name'       => ['required', 'string', 'max:120'],
            'age'        => ['nullable', 'integer', 'between:17,90'],
            'department' => ['nullable', 'string', 'max:120'],
            'position'   => ['nullable', 'string', 'max:120'],
            'role'       => ['required', Rule::in(['reporter', 'admin'])],
        ]);

        $user->update($validated);

        return response()->json($user);
    }

    public function addPoints(Request $request, User $user)
    {
        $roomId = $this->roomId($request);
        $this->ensureRoomMember($request, $user->id);
        $validated = $request->validate([
            'points' => ['required', 'integer', 'between:-100,100', 'not_in:0'],
            'note' => ['nullable', 'string', 'max:500'],
            'evidence' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'points.not_in' => 'Nilai poin tidak boleh 0.',
        ]);

        if ($user->role === 'admin') {
            return response()->json([
                'message' => 'Poin manual hanya bisa ditambahkan ke user non-admin.',
            ], 422);
        }

        $targetUserId = (int) $user->id;
        $createdViolation = null;
        $createdPointLog = null;
        $photoPaths = [];

        if ($request->hasFile('evidence')) {
            $photoPaths[] = $this->bunnyStorage->isEnabled()
                ? $this->bunnyStorage->upload($request->file('evidence'), 'violations')
                : $request->file('evidence')->store('violations', 'public');
        }

        DB::transaction(function () use ($request, $validated, $targetUserId, $roomId, $photoPaths, &$createdViolation, &$createdPointLog) {
            $systemRule = RuleModel::query()->updateOrCreate(
                ['name' => self::MANUAL_POINT_RULE_NAME, 'room_id' => $roomId],
                [
                    'category' => 'System',
                    'description' => self::MANUAL_POINT_RULE_DESCRIPTION,
                    'admin_only' => true,
                ]
            );

            $createdViolation = Violation::query()->create([
                'room_id' => $roomId,
                'rule_id' => $systemRule->id,
                'reporter_id' => $request->user()->id,
                'violator_id' => $targetUserId,
                'description' => $validated['note'] ?? 'Input poin manual oleh admin.',
                'photos' => $photoPaths,
                'status' => 'verified',
                'incident_at' => now(),
            ]);

            $createdPointLog = PointLog::query()->create([
                'user_id' => $targetUserId,
                'violation_id' => $createdViolation->id,
                'points' => (int) $validated['points'],
            ]);

            $this->syncUserPoints([$targetUserId]);
        });

        $latestPoints = (int) DB::table('users')->where('id', $targetUserId)->value('points');

        return response()->json([
            'message' => 'Poin manual berhasil ditambahkan.',
            'data' => [
                'user_id' => $targetUserId,
                'points_added' => (int) $createdPointLog->points,
                'current_points' => $latestPoints,
                'log_id' => $createdPointLog->id,
                'violation_id' => $createdViolation->id,
            ],
        ], 201);
    }

    public function pendingReports()
    {
        $roomId = $this->roomId(request());

        return Violation::with(['rule:id,name', 'reporter:id,name,department,photo', 'violator:id,name,department,photo'])
            ->where('room_id', $roomId)
            ->where('status', 'pending')
            ->latest()
            ->get();
    }

    public function verificationHistory(Request $request)
    {
        $roomId = $this->roomId($request);
        $perPage  = min(100, max(1, (int) $request->query('per_page', 10)));
        $page     = max(1, (int) $request->query('page', 1));
        $status   = $request->query('status', 'all');   // all | verified | rejected
        $dateMode = $request->query('date_mode', 'all'); // all | daily | monthly | yearly

        $query = Violation::with(['rule:id,name', 'reporter:id,name,department,photo', 'violator:id,name,department,photo'])
            ->where('room_id', $roomId);

        // ── Status filter ────────────────────────────────────────────────
        if ($status === 'verified' || $status === 'rejected') {
            $query->where('status', $status);
        } else {
            $query->whereIn('status', ['verified', 'rejected']);
        }

        // ── Date filter ──────────────────────────────────────────────────
        switch ($dateMode) {
            case 'daily':
                $date  = $request->query('date', now()->toDateString());
                $start = Carbon::parse($date)->startOfDay();
                $end   = Carbon::parse($date)->endOfDay();
                $query->whereBetween('updated_at', [$start, $end]);
                break;

            case 'monthly':
                $month = $request->query('month', now()->format('Y-m'));
                $dt    = Carbon::createFromFormat('Y-m', $month);
                $query->whereBetween('updated_at', [$dt->copy()->startOfMonth(), $dt->copy()->endOfMonth()]);
                break;

            case 'yearly':
                $year  = (int) $request->query('year', now()->year);
                $start = Carbon::createFromDate($year, 1, 1)->startOfDay();
                $end   = Carbon::createFromDate($year, 12, 31)->endOfDay();
                $query->whereBetween('updated_at', [$start, $end]);
                break;

            // 'all' → no date filter
        }

        return $query->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);
    }

    /* ══════════════════════════════════════════════
       HELPERS: filter date range by period params
    ══════════════════════════════════════════════ */
    private function resolveDateRange(Request $request): array
    {
        $period = $request->input('period', 'monthly');

        switch ($period) {
            case 'daily':
                $date  = $request->input('date', now()->toDateString());
                $start = Carbon::parse($date)->startOfDay();
                $end   = Carbon::parse($date)->endOfDay();
                $label = Carbon::parse($date)->translatedFormat('d F Y');
                break;

            case 'yearly':
                $year  = (int) $request->input('year', now()->year);
                $start = Carbon::createFromDate($year, 1, 1)->startOfDay();
                $end   = Carbon::createFromDate($year, 12, 31)->endOfDay();
                $label = "Tahun $year";
                break;

            case 'monthly':
            default:
                $month = $request->input('month', now()->format('Y-m'));
                $dt    = Carbon::createFromFormat('Y-m', $month);
                $start = $dt->copy()->startOfMonth();
                $end   = $dt->copy()->endOfMonth();
                $label = $dt->translatedFormat('F Y');
                break;
        }

        return [$start, $end, $label];
    }

    private function buildReportRows(Carbon $start, Carbon $end, int $roomId)
    {
        // Group violations (status verified/pending) by violator in date range
        // Sum reporter's spotting points and subtract violator's received points
        $users = User::select('users.id', 'users.name', 'users.department', 'users.position')
            ->join('room_members as rm', function ($join) use ($roomId) {
                $join->on('users.id', '=', 'rm.user_id')
                    ->where('rm.room_id', '=', $roomId)
                    ->where('rm.role', '!=', 'admin');
            })
            ->orderByDesc('points')
            ->get();

        return $users->map(function ($user) use ($start, $end, $roomId) {
            // Points gained as reporter (spotting)
            $reported = Violation::where('reporter_id', $user->id)
                ->where('room_id', $roomId)
                ->whereBetween('created_at', [$start, $end])
                ->where('status', 'verified')
                ->count();

            // Points lost as violator
            $violated = Violation::where('violator_id', $user->id)
                ->where('room_id', $roomId)
                ->whereBetween('created_at', [$start, $end])
                ->where('status', 'verified')
                ->count();

            $user->total_spotting = $reported;
            $user->total_violated = $violated;
            $user->poin           = $reported - $violated;

            return $user;
        })->sortByDesc('poin')->values();
    }

    /* ══════════════════════════════════════════════
       EXPORT EXCEL (CSV)
    ══════════════════════════════════════════════ */
    public function exportExcel(Request $request)
    {
        $roomId = $this->roomId($request);
        [$start, $end, $label] = $this->resolveDateRange($request);
        $rows = $this->buildReportRows($start, $end, $roomId);

        $filename = 'laporan-poin-' . str_replace(' ', '-', strtolower($label)) . '.csv';

        $headers = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = static function () use ($rows, $label, $start, $end) {
            $handle = fopen('php://output', 'w');

            // BOM for Excel UTF-8 compatibility
            fprintf($handle, chr(0xEF) . chr(0xBB) . chr(0xBF));

            // Meta header
            fputcsv($handle, ["Laporan Poin Karyawan — {$label}"]);
            fputcsv($handle, ["Periode: {$start->format('d/m/Y')} s/d {$end->format('d/m/Y')}"]);
            fputcsv($handle, ["Digenerate: " . now()->format('d/m/Y H:i')]);
            fputcsv($handle, []); // empty row

            // Column headers
            fputcsv($handle, ['No', 'Nama', 'Departemen', 'Jabatan', 'Total Spotting', 'Poin Periode']);

            // Data rows
            foreach ($rows as $i => $row) {
                fputcsv($handle, [
                    $i + 1,
                    $row->name,
                    $row->department ?? '-',
                    $row->position   ?? '-',
                    $row->total_spotting,
                    $row->poin,
                ]);
            }

            // Summary
            fputcsv($handle, []);
            fputcsv($handle, ['', 'TOTAL', '', '', $rows->sum('total_spotting'), $rows->sum('poin')]);

            fclose($handle);
        };

        return response()->stream($callback, 200, $headers);
    }

    /* ══════════════════════════════════════════════
       EXPORT PDF (dompdf — direct instantiation)
    ══════════════════════════════════════════════ */
    public function exportPdf(Request $request)
    {
        $roomId = $this->roomId($request);
        [$start, $end, $label] = $this->resolveDateRange($request);
        $rows = $this->buildReportRows($start, $end, $roomId);

        $html = view('exports.points-report', compact('rows', 'label'))->render();
        $filename = 'laporan-poin-' . str_replace(' ', '-', strtolower($label)) . '.pdf';

        $options = new \Dompdf\Options();
        $options->set('defaultFont', 'Helvetica');
        $options->set('isHtml5ParserEnabled', true);
        $options->set('isRemoteEnabled', false);
        $options->set('dpi', 110);

        $dompdf = new \Dompdf\Dompdf($options);
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type'        => 'application/pdf',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control'       => 'no-cache, no-store',
        ]);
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

    private function roomId(Request $request): int
    {
        return (int) $request->attributes->get('room')->id;
    }

    private function ensureRoomMember(Request $request, int $userId): void
    {
        $exists = DB::table('room_members')
            ->where('room_id', $this->roomId($request))
            ->where('user_id', $userId)
            ->exists();

        if (!$exists) {
            abort(404);
        }
    }
}
