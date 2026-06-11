<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\RuleController;
use App\Http\Controllers\Api\TutorialController;
use App\Http\Controllers\Api\ViolationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/media', function (Request $request) {
    $path = (string) $request->query('path', '');
    $normalized = str_replace('\\', '/', ltrim($path, '/'));
    $normalized = preg_replace('#^(?:public|storage)/#i', '', $normalized) ?? '';

    if ($normalized === '' || str_contains($normalized, '..')) {
        abort(404);
    }

    if (!Storage::disk('public')->exists($normalized)) {
        abort(404);
    }

    return Storage::disk('public')->response($normalized);
});

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);

Route::middleware('jwt.auth')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/refresh', [AuthController::class, 'refresh']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::post('/tutorial/complete', [TutorialController::class, 'complete']);

    Route::get('/rooms', [RoomController::class, 'index']);
    Route::post('/rooms', [RoomController::class, 'store']);
    Route::post('/rooms/join', [RoomController::class, 'join']);
    Route::patch('/rooms/{room}', [RoomController::class, 'update']);
    Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);
    Route::post('/rooms/{room}/admins', [RoomController::class, 'addAdmin']);

    Route::middleware('room.member')->group(function () {
        Route::get('/dashboard/leaderboard', [DashboardController::class, 'leaderboard']);
        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

        Route::get('/rules', [RuleController::class, 'index']);
        Route::get('/users', [ViolationController::class, 'users']);

        Route::get('/violations', [ViolationController::class, 'index']);
        Route::get('/violations/my', [ViolationController::class, 'myReports']);
        Route::post('/violations', [ViolationController::class, 'store']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::post('/profile/photo', [ProfileController::class, 'updatePhoto']);
        Route::delete('/profile/photo', [ProfileController::class, 'deletePhoto']);

        Route::middleware('room.admin')->prefix('admin')->group(function () {
            Route::get('/users', [AdminController::class, 'users']);
            Route::put('/users/{user}', [AdminController::class, 'updateUser']);
            Route::post('/users/{user}/points', [AdminController::class, 'addPoints']);
            Route::get('/reports/pending', [AdminController::class, 'pendingReports']);
            Route::get('/reports/history', [AdminController::class, 'verificationHistory']);
            Route::get('/report-summary', [AdminController::class, 'reportSummary']);
            Route::patch('/violations/{violation}/status', [ViolationController::class, 'updateStatus']);

            Route::post('/rules', [RuleController::class, 'store']);
            Route::get('/rules/deleted', [RuleController::class, 'deleted']);
            Route::patch('/rules/{id}/restore', [RuleController::class, 'restore'])->whereNumber('id');
            Route::put('/rules/{rule}', [RuleController::class, 'update']);
            Route::delete('/rules/{rule}', [RuleController::class, 'destroy']);

            Route::get('/export/excel', [AdminController::class, 'exportExcel']);
            Route::get('/export/pdf', [AdminController::class, 'exportPdf']);
        });
    });
});
