<!doctype html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Poin - {{ $label }}</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            padding: 24px;
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 11px;
            color: #1f2937;
            background: #ffffff;
        }
        .report {
            border: 1px solid #d9e2ef;
        }
        .header {
            background: #133b67;
            color: #ffffff;
            padding: 18px 20px;
            border-bottom: 3px solid #0d2743;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
        }
        .header-left {
            width: 75%;
            vertical-align: top;
        }
        .header-right {
            text-align: right;
            vertical-align: top;
        }
        .brand {
            font-size: 19px;
            font-weight: 700;
            letter-spacing: 0.2px;
        }
        .brand-sub {
            margin-top: 2px;
            font-size: 10px;
            opacity: 0.85;
        }
        .title {
            margin-top: 12px;
            font-size: 14px;
            font-weight: 700;
        }
        .meta {
            margin-top: 4px;
            font-size: 10px;
            opacity: 0.9;
        }
        .badge {
            display: inline-block;
            padding: 5px 10px;
            border: 1px solid #9ec3e5;
            background: #1d4f82;
            font-size: 9px;
            font-weight: 700;
            letter-spacing: 0.08em;
        }
        .summary-wrap {
            padding: 14px 18px 10px;
            background: #f7fbff;
            border-bottom: 1px solid #d9e2ef;
        }
        .summary-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }
        .summary-table td {
            border: 1px solid #d9e2ef;
            background: #ffffff;
            text-align: center;
            padding: 10px 6px;
        }
        .summary-num {
            font-size: 20px;
            font-weight: 700;
            color: #1e40af;
            line-height: 1;
        }
        .summary-lbl {
            margin-top: 4px;
            font-size: 10px;
            color: #5b6b84;
        }
        .formula {
            margin-top: 10px;
            font-size: 10px;
            color: #475569;
            text-align: center;
        }
        .content {
            padding: 14px 18px 18px;
        }
        .data-table {
            width: 100%;
            border-collapse: collapse;
        }
        .data-table th {
            border: 1px solid #cfd9e8;
            background: #e9f0f8;
            color: #2a4365;
            padding: 8px;
            font-size: 9px;
            font-weight: 700;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .data-table td {
            border: 1px solid #d6deea;
            padding: 8px;
            font-size: 10px;
            vertical-align: middle;
        }
        .data-table tr.alt td {
            background: #f8fbff;
        }
        .rank {
            width: 38px;
            text-align: center;
            font-weight: 700;
            color: #516782;
        }
        .center {
            text-align: center;
        }
        .dept {
            color: #55667e;
        }
        .total-row td {
            background: #edf3ff;
            color: #1e3a8a;
            font-weight: 700;
        }
        .total-label {
            text-align: right;
        }
        .point-pos {
            color: #065f46;
            font-weight: 700;
        }
        .point-neg {
            color: #b91c1c;
            font-weight: 700;
        }
        .point-zero {
            color: #334155;
            font-weight: 700;
        }
        .footer {
            border-top: 1px solid #d9e2ef;
            background: #f8fbff;
            padding: 10px 18px;
            font-size: 9px;
            color: #64748b;
        }
        .footer-table {
            width: 100%;
            border-collapse: collapse;
        }
        .footer-right {
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="report">
        <div class="header">
            <table class="header-table">
                <tr>
                    <td class="header-left">
                        <div class="brand">One Day One New Behavior</div>
                        <div class="brand-sub">Sistem Monitoring Kebiasaan Internal</div>
                        <div class="title">Laporan Poin Karyawan - {{ $label }}</div>
                        <div class="meta">Digenerate: {{ now()->format('d M Y, H:i') }} WIB</div>
                    </td>
                    <td class="header-right">
                        <span class="badge">LAPORAN RESMI</span>
                    </td>
                </tr>
            </table>
        </div>

        <div class="summary-wrap">
            <table class="summary-table">
                <tr>
                    <td>
                        <div class="summary-num">{{ $rows->count() }}</div>
                        <div class="summary-lbl">Total Karyawan</div>
                    </td>
                    <td>
                        <div class="summary-num">{{ $rows->sum('total_spotting') }}</div>
                        <div class="summary-lbl">Total Spotting</div>
                    </td>
                    <td>
                        <div class="summary-num">{{ $rows->sum('total_violated') }}</div>
                        <div class="summary-lbl">Total Kena Spotting</div>
                    </td>
                    <td>
                        <div class="summary-num">{{ $rows->sum('poin') }}</div>
                        <div class="summary-lbl">Total Poin Periode</div>
                    </td>
                </tr>
            </table>
            <div class="formula">Rumus poin periode: Total Spotting - Kena Spotting.</div>
        </div>

        <div class="content">
            <table class="data-table">
                <thead>
                    <tr>
                        <th class="center" style="width:42px;">#</th>
                        <th>Nama Karyawan</th>
                        <th>Departemen</th>
                        <th>Jabatan</th>
                        <th class="center" style="width:84px;">Spotting</th>
                        <th class="center" style="width:84px;">Kena</th>
                        <th class="center" style="width:96px;">Poin Periode</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($rows as $i => $row)
                        <tr class="{{ $i % 2 === 1 ? 'alt' : '' }}">
                            <td class="rank">{{ $i + 1 }}</td>
                            <td><strong>{{ $row->name }}</strong></td>
                            <td class="dept">{{ $row->department ?? '-' }}</td>
                            <td class="dept">{{ $row->position ?? '-' }}</td>
                            <td class="center">{{ $row->total_spotting }}</td>
                            <td class="center">{{ $row->total_violated }}</td>
                            <td class="center">
                                @if($row->poin > 0)
                                    <span class="point-pos">+{{ $row->poin }}</span>
                                @elseif($row->poin < 0)
                                    <span class="point-neg">{{ $row->poin }}</span>
                                @else
                                    <span class="point-zero">0</span>
                                @endif
                            </td>
                        </tr>
                    @endforeach
                    <tr class="total-row">
                        <td colspan="4" class="total-label">TOTAL</td>
                        <td class="center">{{ $rows->sum('total_spotting') }}</td>
                        <td class="center">{{ $rows->sum('total_violated') }}</td>
                        <td class="center">{{ $rows->sum('poin') }}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="footer">
            <table class="footer-table">
                <tr>
                    <td>Dokumen ini digenerate otomatis oleh sistem One Day One New Behavior.</td>
                    <td class="footer-right">Periode: {{ $label }} | Halaman 1/1</td>
                </tr>
            </table>
        </div>
    </div>
</body>
</html>
