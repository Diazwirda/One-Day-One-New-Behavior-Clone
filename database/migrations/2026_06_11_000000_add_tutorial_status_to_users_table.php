<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('company_tutorial_completed')->default(false)->after('role');
            $table->boolean('user_tutorial_completed')->default(false)->after('company_tutorial_completed');
            $table->boolean('admin_tutorial_completed')->default(false)->after('user_tutorial_completed');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'company_tutorial_completed',
                'user_tutorial_completed',
                'admin_tutorial_completed',
            ]);
        });
    }
};
