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
use Illuminate\Support\Str;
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
                'violator_ids' => [$targetUserId],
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
            ->get()
            ->each->append('violators');
    }

    public function verificationHistory(Request $request)
    {
        $roomId = $this->roomId($request);
        $perPage  = min(100, max(1, (int) $request->query('per_page', 10)));
        $page     = max(1, (int) $request->query('page', 1));
        $status   = $request->query('status', 'all');
        $dateMode = $request->query('date_mode', 'all');

        $query = Violation::with(['rule:id,name', 'reporter:id,name,department,photo', 'violator:id,name,department,photo'])
            ->where('room_id', $roomId);

        if ($status === 'verified' || $status === 'rejected') {
            $query->where('status', $status);
        } else {
            $query->whereIn('status', ['verified', 'rejected']);
        }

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
        }

        $reports = $query->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);

        $reports->getCollection()->each->append('violators');

        return $reports;
    }

    private function resolveDateRange(Request $request): array
    {
        $period = $request->input('period', 'monthly');

        switch ($period) {
            case 'yearly':
                $year = (int) $request->input('year', now()->year);
                $start = Carbon::createFromDate($year, 1, 1)->startOfDay();
                $end = Carbon::createFromDate($year, 12, 31)->endOfDay();
                $label = "Tahun $year";
                break;

            case 'monthly':
            default:
                $period = 'monthly';
                $month = $request->input('month', now()->format('Y-m'));
                $date = Carbon::createFromFormat('Y-m', $month);
                $start = $date->copy()->startOfMonth();
                $end = $date->copy()->endOfMonth();
                $label = $date->translatedFormat('F Y');
                break;
        }

        return [$start, $end, $label, $period];
    }

    private function buildActivityReport(Carbon $start, Carbon $end, int $roomId, string $period): array
    {
        $buckets = $this->initializeReportBuckets($start, $end, $period);

        $spottingTotal = 0;
        Violation::query()
            ->where('room_id', $roomId)
            ->where('status', 'verified')
            ->where(function ($query) use ($start, $end) {
                $query->whereBetween('incident_at', [$start, $end])
                    ->orWhere(function ($fallback) use ($start, $end) {
                        $fallback->whereNull('incident_at')
                            ->whereBetween('created_at', [$start, $end]);
                    });
            })
            ->get(['incident_at', 'created_at'])
            ->each(function (Violation $violation) use (&$buckets, &$spottingTotal, $period) {
                $occurredAt = $violation->incident_at ?? $violation->created_at;
                if (!$occurredAt) {
                    return;
                }

                $key = $this->reportBucketKey(Carbon::parse($occurredAt), $period);
                if (!isset($buckets[$key])) {
                    return;
                }

                $buckets[$key]['spotting_count']++;
                $spottingTotal++;
            });

        $newUsersTotal = 0;
        DB::table('room_members')
            ->where('room_id', $roomId)
            ->where(function ($query) use ($start, $end) {
                $query->whereBetween('joined_at', [$start, $end])
                    ->orWhere(function ($fallback) use ($start, $end) {
                        $fallback->whereNull('joined_at')
                            ->whereBetween('created_at', [$start, $end]);
                    });
            })
            ->get(['joined_at', 'created_at'])
            ->each(function ($member) use (&$buckets, &$newUsersTotal, $period) {
                $joinedAt = $member->joined_at ?? $member->created_at;
                if (!$joinedAt) {
                    return;
                }

                $key = $this->reportBucketKey(Carbon::parse($joinedAt), $period);
                if (!isset($buckets[$key])) {
                    return;
                }

                $buckets[$key]['new_user_count']++;
                $newUsersTotal++;
            });

        return [
            'summary' => [
                'total_spotting' => $spottingTotal,
                'total_new_users' => $newUsersTotal,
            ],
            'breakdown' => array_values($buckets),
        ];
    }

    private function initializeReportBuckets(Carbon $start, Carbon $end, string $period): array
    {
        $buckets = [];
        $cursor = $period === 'yearly'
            ? $start->copy()->startOfMonth()
            : $start->copy()->startOfDay();
        $limit = $period === 'yearly'
            ? $end->copy()->startOfMonth()
            : $end->copy()->startOfDay();

        while ($cursor <= $limit) {
            $key = $this->reportBucketKey($cursor, $period);
            $buckets[$key] = [
                'label' => $period === 'yearly'
                    ? $cursor->translatedFormat('F Y')
                    : $cursor->translatedFormat('d M Y'),
                'spotting_count' => 0,
                'new_user_count' => 0,
            ];

            $cursor = $period === 'yearly'
                ? $cursor->copy()->addMonth()
                : $cursor->copy()->addDay();
        }

        return $buckets;
    }

    private function reportBucketKey(Carbon $date, string $period): string
    {
        return $period === 'yearly'
            ? $date->format('Y-m')
            : $date->format('Y-m-d');
    }

    public function reportSummary(Request $request)
    {
        $roomId = $this->roomId($request);
        [$start, $end, $label, $period] = $this->resolveDateRange($request);
        $report = $this->buildActivityReport($start, $end, $roomId, $period);

        return response()->json([
            'period' => $period,
            'label' => $label,
            'start_date' => $start->toDateString(),
            'end_date' => $end->toDateString(),
            'summary' => $report['summary'],
            'breakdown' => $report['breakdown'],
        ]);
    }

    public function exportExcel(Request $request)
    {
        $roomId = $this->roomId($request);
        [$start, $end, $label, $period] = $this->resolveDateRange($request);
        $report = $this->buildActivityReport($start, $end, $roomId, $period);
        $filename = 'laporan-aktivitas-admin-' . Str::slug($label) . '.xlsx';
        $path = $this->buildActivityReportXlsx($report, $label, $period, $start, $end);

        return response()->download($path, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Cache-Control' => 'no-cache, no-store',
        ])->deleteFileAfterSend(true);
    }

    private function buildActivityReportXlsx(array $report, string $label, string $period, Carbon $start, Carbon $end): string
    {
        $path = tempnam(sys_get_temp_dir(), 'activity-report-');
        $zip = new \ZipArchive();

        if ($zip->open($path, \ZipArchive::OVERWRITE) !== true) {
            abort(500, 'Gagal membuat file Excel.');
        }

        $lastRow = 10 + count($report['breakdown']);
        $summaryRef = 'A6:B8';
        $detailRef = 'A10:C' . $lastRow;

        $zip->addFromString('[Content_Types].xml', $this->xlsxContentTypes());
        $zip->addFromString('_rels/.rels', $this->xlsxRootRelationships());
        $zip->addFromString('docProps/core.xml', $this->xlsxCoreProperties());
        $zip->addFromString('docProps/app.xml', $this->xlsxAppProperties());
        $zip->addFromString('xl/workbook.xml', $this->xlsxWorkbook());
        $zip->addFromString('xl/_rels/workbook.xml.rels', $this->xlsxWorkbookRelationships());
        $zip->addFromString('xl/styles.xml', $this->xlsxStyles());
        $zip->addFromString('xl/worksheets/sheet1.xml', $this->xlsxWorksheet($report, $label, $period, $start, $end, $lastRow));
        $zip->addFromString('xl/worksheets/_rels/sheet1.xml.rels', $this->xlsxWorksheetRelationships());
        $zip->addFromString('xl/tables/table1.xml', $this->xlsxTable('1', 'Ringkasan', $summaryRef, ['Ringkasan', 'Jumlah']));
        $zip->addFromString('xl/tables/table2.xml', $this->xlsxTable('2', 'RincianAktivitas', $detailRef, [$period === 'yearly' ? 'Bulan' : 'Tanggal', 'Aktivitas Spotting', 'User Baru Bergabung']));
        $zip->close();

        return $path;
    }

    private function xlsxWorksheet(array $report, string $label, string $period, Carbon $start, Carbon $end, int $lastRow): string
    {
        $rows = [
            $this->xlsxRow(1, [
                $this->xlsxInlineStringCell('A1', "Laporan Aktivitas Admin - {$label}", 1),
            ]),
            $this->xlsxRow(2, [
                $this->xlsxInlineStringCell('A2', 'Jenis Periode:', 2),
                $this->xlsxInlineStringCell('B2', $period === 'yearly' ? 'Tahunan' : 'Bulanan', 2),
            ]),
            $this->xlsxRow(3, [
                $this->xlsxInlineStringCell('A3', 'Rentang:', 2),
                $this->xlsxInlineStringCell('B3', "{$start->format('d/m/Y')} s/d {$end->format('d/m/Y')}", 2),
            ]),
            $this->xlsxRow(4, [
                $this->xlsxInlineStringCell('A4', 'Digenerate:', 2),
                $this->xlsxInlineStringCell('B4', now()->format('d/m/Y H:i'), 2),
            ]),
            $this->xlsxRow(6, [
                $this->xlsxInlineStringCell('A6', 'Ringkasan', 3),
                $this->xlsxInlineStringCell('B6', 'Jumlah', 3),
            ]),
            $this->xlsxRow(7, [
                $this->xlsxInlineStringCell('A7', 'Aktivitas Spotting Terverifikasi', 4),
                $this->xlsxNumberCell('B7', $report['summary']['total_spotting'], 5),
            ]),
            $this->xlsxRow(8, [
                $this->xlsxInlineStringCell('A8', 'User Baru Bergabung', 4),
                $this->xlsxNumberCell('B8', $report['summary']['total_new_users'], 5),
            ]),
            $this->xlsxRow(10, [
                $this->xlsxInlineStringCell('A10', $period === 'yearly' ? 'Bulan' : 'Tanggal', 3),
                $this->xlsxInlineStringCell('B10', 'Aktivitas Spotting', 3),
                $this->xlsxInlineStringCell('C10', 'User Baru Bergabung', 3),
            ]),
        ];

        $rowNumber = 11;
        foreach ($report['breakdown'] as $item) {
            $rows[] = $this->xlsxRow($rowNumber, [
                $this->xlsxInlineStringCell("A{$rowNumber}", $item['label'], 4),
                $this->xlsxNumberCell("B{$rowNumber}", $item['spotting_count'], 5),
                $this->xlsxNumberCell("C{$rowNumber}", $item['new_user_count'], 5),
            ]);
            $rowNumber++;
        }

        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            . 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<dimension ref="A1:C' . $lastRow . '"/>'
            . '<sheetViews><sheetView workbookViewId="0"/></sheetViews>'
            . '<sheetFormatPr defaultRowHeight="18"/>'
            . '<cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="3" width="24" customWidth="1"/></cols>'
            . '<sheetData>' . implode('', $rows) . '</sheetData>'
            . '<mergeCells count="1"><mergeCell ref="A1:C1"/></mergeCells>'
            . '<tableParts count="2"><tablePart r:id="rId1"/><tablePart r:id="rId2"/></tableParts>'
            . '</worksheet>';
    }

    private function xlsxRow(int $index, array $cells): string
    {
        return '<row r="' . $index . '">' . implode('', $cells) . '</row>';
    }

    private function xlsxInlineStringCell(string $cell, string $value, int $style = 0): string
    {
        return '<c r="' . $cell . '" s="' . $style . '" t="inlineStr"><is><t>' . $this->xml($value) . '</t></is></c>';
    }

    private function xlsxNumberCell(string $cell, int|float $value, int $style = 0): string
    {
        return '<c r="' . $cell . '" s="' . $style . '"><v>' . $value . '</v></c>';
    }

    private function xlsxTable(string $id, string $name, string $ref, array $headers): string
    {
        $columns = [];
        foreach ($headers as $index => $header) {
            $columns[] = '<tableColumn id="' . ($index + 1) . '" name="' . $this->xml($header) . '"/>';
        }

        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="' . $id . '" name="' . $name . '" displayName="' . $name . '" ref="' . $ref . '" totalsRowShown="0">'
            . '<autoFilter ref="' . $ref . '"/>'
            . '<tableColumns count="' . count($headers) . '">' . implode('', $columns) . '</tableColumns>'
            . '<tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/>'
            . '</table>';
    }

    private function xlsxContentTypes(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            . '<Default Extension="xml" ContentType="application/xml"/>'
            . '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
            . '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
            . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            . '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            . '<Override PartName="/xl/tables/table1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>'
            . '<Override PartName="/xl/tables/table2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>'
            . '</Types>';
    }

    private function xlsxRootRelationships(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
            . '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
            . '</Relationships>';
    }

    private function xlsxWorkbook(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<sheets><sheet name="Laporan Aktivitas" sheetId="1" r:id="rId1"/></sheets>'
            . '</workbook>';
    }

    private function xlsxWorkbookRelationships(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            . '</Relationships>';
    }

    private function xlsxWorksheetRelationships(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table1.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table2.xml"/>'
            . '</Relationships>';
    }

    private function xlsxStyles(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . '<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF1F2937"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FF475569"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'
            . '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2563EB"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/><bgColor indexed="64"/></patternFill></fill></fills>'
            . '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD7E3F3"/></left><right style="thin"><color rgb="FFD7E3F3"/></right><top style="thin"><color rgb="FFD7E3F3"/></top><bottom style="thin"><color rgb="FFD7E3F3"/></bottom><diagonal/></border></borders>'
            . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            . '<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"/><xf numFmtId="1" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyNumberFormat="1"/></cellXfs>'
            . '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
            . '</styleSheet>';
    }

    private function xlsxCoreProperties(): string
    {
        $timestamp = now()->toIso8601String();

        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
            . '<dc:title>Laporan Aktivitas Admin</dc:title><dc:creator>One Day One Behavior</dc:creator>'
            . '<dcterms:created xsi:type="dcterms:W3CDTF">' . $timestamp . '</dcterms:created>'
            . '<dcterms:modified xsi:type="dcterms:W3CDTF">' . $timestamp . '</dcterms:modified>'
            . '</cp:coreProperties>';
    }

    private function xlsxAppProperties(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
            . '<Application>One Day One Behavior</Application></Properties>';
    }

    private function xml(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_XML1, 'UTF-8');
    }

    public function exportPdf(Request $request)
    {
        $roomId = $this->roomId($request);
        [$start, $end, $label, $period] = $this->resolveDateRange($request);
        $report = $this->buildActivityReport($start, $end, $roomId, $period);
        $periodLabel = $period === 'yearly' ? 'Tahunan' : 'Bulanan';
        $generatedAt = now();
        $html = view('exports.points-report', compact('report', 'label', 'periodLabel', 'generatedAt'))->render();
        $filename = 'laporan-aktivitas-admin-' . Str::slug($label) . '.pdf';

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
