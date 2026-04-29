<!doctype html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Aktivitas Admin - {{ $label }}</title>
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
        .title {
            font-size: 18px;
            font-weight: 700;
        }
        .meta {
            margin-top: 6px;
            font-size: 10px;
            opacity: 0.92;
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
            padding: 12px 8px;
        }
        .summary-num {
            font-size: 22px;
            font-weight: 700;
            color: #1e40af;
            line-height: 1;
        }
        .summary-lbl {
            margin-top: 5px;
            font-size: 10px;
            color: #5b6b84;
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
            text-transform: uppercase;
        }
        .data-table td {
            border: 1px solid #d6deea;
            padding: 8px;
            font-size: 10px;
        }
        .data-table tr.alt td {
            background: #f8fbff;
        }
        .center {
            text-align: center;
        }
        .footer {
            border-top: 1px solid #d9e2ef;
            background: #f8fbff;
            padding: 10px 18px;
            font-size: 9px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="report">
        <div class="header">
            <div class="title">Laporan Aktivitas Admin - {{ $label }}</div>
            <div class="meta">Periode {{ $periodLabel }} | Digenerate {{ $generatedAt->format('d M Y, H:i') }} WIB</div>
        </div>

        <div class="summary-wrap">
            <table class="summary-table">
                <tr>
                    <td>
                        <div class="summary-num">{{ $report['summary']['total_spotting'] }}</div>
                        <div class="summary-lbl">Spotting Terverifikasi</div>
                    </td>
                    <td>
                        <div class="summary-num">{{ $report['summary']['total_new_users'] }}</div>
                        <div class="summary-lbl">User Baru Bergabung</div>
                    </td>
                </tr>
            </table>
        </div>

        <div class="content">
            <table class="data-table">
                <thead>
                    <tr>
                        <th class="center" style="width:42px;">#</th>
                        <th>{{ $periodLabel === 'Tahunan' ? 'Bulan' : 'Tanggal' }}</th>
                        <th class="center" style="width:140px;">Aktivitas Spotting</th>
                        <th class="center" style="width:140px;">User Baru</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($report['breakdown'] as $index => $row)
                        <tr class="{{ $index % 2 === 1 ? 'alt' : '' }}">
                            <td class="center">{{ $index + 1 }}</td>
                            <td>{{ $row['label'] }}</td>
                            <td class="center">{{ $row['spotting_count'] }}</td>
                            <td class="center">{{ $row['new_user_count'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>

        <div class="footer">
            Spotting dihitung dari laporan yang sudah diverifikasi. User baru dihitung dari tanggal bergabung di room aktif.
        </div>
    </div>
</body>
</html>
