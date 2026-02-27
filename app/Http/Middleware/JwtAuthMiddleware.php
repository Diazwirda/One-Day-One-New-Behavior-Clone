<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Support\JwtService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class JwtAuthMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $bearer = $request->bearerToken();
        if (!$bearer) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $payload = JwtService::parse($bearer);
        if (!$payload || !isset($payload['sub'])) {
            return response()->json(['message' => 'Token invalid atau expired'], 401);
        }

        $user = User::find($payload['sub']);
        if (!$user) {
            return response()->json(['message' => 'User tidak ditemukan'], 401);
        }

        $request->setUserResolver(fn () => $user);

        return $next($request);
    }
}

