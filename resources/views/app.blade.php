<!doctype html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>One Day One New Behavior</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=1">
    <link rel="alternate icon" href="/favicon.ico">
    <style>
        body { margin: 0; font-family: Arial, sans-serif; background: #f8fafc; color: #0f172a; }
        .asset-warning { max-width: 760px; margin: 48px auto; padding: 20px; border: 1px solid #cbd5e1; border-radius: 12px; background: #fff; }
        .asset-warning h2 { margin: 0 0 12px; color: #1E3A5F; }
        .asset-warning code { background: #e2e8f0; padding: 2px 6px; border-radius: 6px; }
    </style>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @endif
</head>
<body>
<div id="app"></div>
@if (!file_exists(public_path('build/manifest.json')) && !file_exists(public_path('hot')))
    <div class="asset-warning">
        <h2>Frontend belum dijalankan</h2>
        <p>Asset React belum tersedia, jadi halaman tampak kosong.</p>
        <p>Jalankan salah satu:</p>
        <p><code>npm install && npm run dev</code> (development)</p>
        <p>atau <code>npm install && npm run build</code> (production)</p>
    </div>
@endif
</body>
</html>
