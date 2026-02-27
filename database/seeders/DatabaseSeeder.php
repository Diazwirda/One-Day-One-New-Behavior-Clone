<?php

namespace Database\Seeders;

use App\Models\Rule;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@onedayonerule.local'],
            [
                'name' => 'Admin One Day One Rule',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'department' => 'Management',
                'position' => 'System Admin',
                'age' => 30,
            ]
        );

        $rules = [
            'Kursi tidak dirapikan setelah meninggalkan meja kerja',
            'Sandal tidak dirapikan di rak sandal/sepatu',
            'Kabel tidak dirapikan',
            'Piring/gelas tidak dicuci sendiri',
            'Penamaan file tidak sesuai format yang ditentukan',
            'Pemimpin tidak memberikan rangkuman saat meeting',
        ];

        foreach ($rules as $ruleName) {
            Rule::firstOrCreate(
                ['name' => $ruleName],
                [
                    'description' => $ruleName,
                    'category' => 'Internal Behavior',
                ]
            );
        }
    }
}
