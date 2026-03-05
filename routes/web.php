<?php

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Route;

Route::get('/media/{path}', function (string $path) {
    $normalized = str_replace('\\', '/', ltrim($path, '/'));
    $normalized = preg_replace('#^(?:public|storage)/#i', '', $normalized) ?? '';

    if ($normalized === '' || str_contains($normalized, '..')) {
        abort(404);
    }

    if (!Storage::disk('public')->exists($normalized)) {
        abort(404);
    }

    return Storage::disk('public')->response($normalized);
})->where('path', '.*');

Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api).*$');
