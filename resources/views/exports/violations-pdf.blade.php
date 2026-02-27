<!doctype html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Violations Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 24px; color: #1f2937; }
        h1 { color: #1E3A5F; margin: 0 0 12px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; vertical-align: top; }
        th { background: #e5e7eb; }
        .meta { margin-bottom: 14px; color: #4b5563; font-size: 12px; }
    </style>
</head>
<body>
<h1>One Day One New Behavior - Violations Report</h1>
<p class="meta">Generated at {{ now()->format('Y-m-d H:i:s') }}</p>
<table>
    <thead>
    <tr>
        <th>ID</th>
        <th>Rule</th>
        <th>Reporter</th>
        <th>Violator</th>
        <th>Status</th>
        <th>Incident At</th>
        <th>Description</th>
    </tr>
    </thead>
    <tbody>
    @foreach($rows as $row)
        <tr>
            <td>{{ $row->id }}</td>
            <td>{{ $row->rule?->name }}</td>
            <td>{{ $row->reporter?->name }}</td>
            <td>{{ $row->violator?->name }}</td>
            <td>{{ strtoupper($row->status) }}</td>
            <td>{{ optional($row->incident_at)->format('Y-m-d H:i') }}</td>
            <td>{{ $row->description }}</td>
        </tr>
    @endforeach
    </tbody>
</table>
</body>
</html>
