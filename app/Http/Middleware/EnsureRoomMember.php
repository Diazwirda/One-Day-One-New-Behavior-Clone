<?php

namespace App\Http\Middleware;

use App\Models\Room;
use App\Models\RoomMember;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRoomMember
{
    public function handle(Request $request, Closure $next): Response
    {
        $roomId = (int) $request->header('X-Room-Id', 0);
        if ($roomId < 1) {
            return response()->json(['message' => 'Room aktif belum dipilih.'], 409);
        }

        $room = Room::find($roomId);
        if (!$room) {
            return response()->json(['message' => 'Room tidak ditemukan.'], 404);
        }

        $membership = RoomMember::query()
            ->where('room_id', $room->id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$membership) {
            return response()->json(['message' => 'Kamu belum tergabung di room ini.'], 403);
        }

        $request->attributes->set('room', $room);
        $request->attributes->set('room_membership', $membership);

        return $next($request);
    }
}
