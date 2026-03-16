<?php

namespace App\Services;

use App\Models\Room;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;

class RoomDatabaseService
{
    private const CONNECTION = 'room_provisioning';

    public function provision(Room $room): Room
    {
        [, $path] = $this->ensureDatabase($room);
        $this->configureConnection($path);
        $this->ensureSchema();
        $this->syncMetadata($room);

        return $room->fresh();
    }

    public function syncMetadata(Room $room): void
    {
        [, $path] = $this->ensureDatabase($room);
        $this->configureConnection($path);
        $this->ensureSchema();

        DB::connection(self::CONNECTION)
            ->table('room_meta')
            ->updateOrInsert(
                ['room_id' => $room->id],
                [
                    'name' => $room->name,
                    'slug' => $room->slug,
                    'description' => $room->description,
                    'photo' => $room->photo,
                    'invite_code' => $room->invite_code,
                    'invite_code_enabled' => (int) $room->invite_code_enabled,
                    'invite_code_type' => $room->invite_code_type,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
    }

    private function ensureDatabase(Room $room): array
    {
        $directory = database_path('rooms');
        if (!File::isDirectory($directory)) {
            File::makeDirectory($directory, 0755, true);
        }

        $filename = $room->database_name ?: sprintf('room-%d-%s.sqlite', $room->id, $room->slug);
        $targetPath = $directory.DIRECTORY_SEPARATOR.$filename;
        $currentPath = $room->database_path;

        if ($currentPath && $currentPath !== $targetPath && File::exists($currentPath) && !File::exists($targetPath)) {
            File::copy($currentPath, $targetPath);
        }

        if (!File::exists($targetPath)) {
            File::put($targetPath, '');
        }

        if ($room->database_name !== $filename || $room->database_path !== $targetPath) {
            $room->forceFill([
                'database_name' => $filename,
                'database_path' => $targetPath,
            ])->save();
        }

        return [$filename, $targetPath];
    }

    private function configureConnection(?string $path): void
    {
        Config::set('database.connections.'.self::CONNECTION, [
            'driver' => 'sqlite',
            'database' => $path,
            'prefix' => '',
            'foreign_key_constraints' => true,
        ]);

        DB::purge(self::CONNECTION);
    }

    private function ensureSchema(): void
    {
        $schema = Schema::connection(self::CONNECTION);

        if (!$schema->hasTable('room_meta')) {
            $schema->create('room_meta', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('room_id')->unique();
                $table->string('name');
                $table->string('slug');
                $table->text('description')->nullable();
                $table->string('photo')->nullable();
                $table->string('invite_code', 64)->nullable();
                $table->boolean('invite_code_enabled')->default(true);
                $table->string('invite_code_type', 24)->default('generated');
                $table->timestamps();
            });

            return;
        }

        if (!$schema->hasColumn('room_meta', 'photo')) {
            $schema->table('room_meta', function (Blueprint $table) {
                $table->string('photo')->nullable()->after('description');
            });
        }
    }
}
