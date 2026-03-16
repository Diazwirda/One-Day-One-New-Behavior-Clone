<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Rule extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'room_id',
        'name',
        'description',
        'category',
        'admin_only',
    ];

    protected function casts(): array
    {
        return [
            'admin_only' => 'boolean',
        ];
    }

    public function violations(): HasMany
    {
        return $this->hasMany(Violation::class);
    }
}
