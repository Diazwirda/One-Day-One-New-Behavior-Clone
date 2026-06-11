<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TutorialController extends Controller
{
    private const ALLOWED_KEYS = [
        'company_tutorial_completed',
        'user_tutorial_completed',
        'admin_tutorial_completed',
    ];

    /**
     * Mark a tutorial page as completed for the authenticated user.
     */
    public function complete(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'in:' . implode(',', self::ALLOWED_KEYS)],
        ]);

        $user = $request->user();

        // Admin tutorial can only be completed by admin/can_manage users
        if ($validated['key'] === 'admin_tutorial_completed' && $user->role !== 'admin') {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $user->update([$validated['key'] => true]);

        return response()->json([
            'message' => 'Status tutorial berhasil disimpan.',
            'key' => $validated['key'],
            'completed' => true,
        ]);
    }
}
