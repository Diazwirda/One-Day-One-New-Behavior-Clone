<?php

use App\Models\Room;
use App\Services\RoomDatabaseService;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('invite_code', 32)->nullable()->unique();
            $table->boolean('invite_code_enabled')->default(true);
            $table->string('invite_code_type', 24)->default('generated');
            $table->string('database_name')->nullable();
            $table->string('database_path')->nullable();
            $table->timestamps();
        });

        Schema::create('room_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained('rooms')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('role', 24)->default('reporter');
            $table->timestamp('joined_at')->nullable();
            $table->timestamps();
            $table->unique(['room_id', 'user_id']);
        });

        Schema::table('rules', function (Blueprint $table) {
            $table->foreignId('room_id')->nullable()->after('admin_only')->constrained('rooms')->nullOnDelete();
        });

        Schema::table('violations', function (Blueprint $table) {
            $table->foreignId('room_id')->nullable()->after('rule_id')->constrained('rooms')->nullOnDelete();
        });

        $now = now();
        $defaultRoomId = DB::table('rooms')->insertGetId([
            'name' => 'Umum',
            'slug' => 'umum',
            'description' => 'Room default untuk data yang sudah ada sebelum fitur room aktif.',
            'created_by' => DB::table('users')->where('role', 'admin')->value('id'),
            'invite_code' => 'UMUM'.strtoupper(Str::random(4)),
            'invite_code_enabled' => 1,
            'invite_code_type' => 'generated',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        DB::table('rules')->update(['room_id' => $defaultRoomId]);
        DB::table('violations')->update(['room_id' => $defaultRoomId]);

        $members = DB::table('users')
            ->select('id', 'role')
            ->get()
            ->map(fn ($user) => [
                'room_id' => $defaultRoomId,
                'user_id' => $user->id,
                'role' => $user->role === 'admin' ? 'admin' : 'reporter',
                'joined_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ])
            ->all();

        if (!empty($members)) {
            DB::table('room_members')->insert($members);
        }

        $room = Room::find($defaultRoomId);
        if ($room) {
            app(RoomDatabaseService::class)->provision($room);
        }
    }

    public function down(): void
    {
        Schema::table('violations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('room_id');
        });

        Schema::table('rules', function (Blueprint $table) {
            $table->dropConstrainedForeignId('room_id');
        });

        Schema::dropIfExists('room_members');
        Schema::dropIfExists('rooms');
    }
};
