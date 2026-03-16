<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRoomAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $membership = $request->attributes->get('room_membership');

        if (!$membership || $membership->role !== 'admin') {
            return response()->json(['message' => 'Akses admin room ditolak.'], 403);
        }

        return $next($request);
    }
}
