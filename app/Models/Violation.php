<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Violation extends Model
{
    use HasFactory;

    protected $fillable = [
        'room_id',
        'rule_id',
        'reporter_id',
        'violator_id',
        'description',
        'photos',
        'status',
        'reject_reason',
        'incident_at',
    ];

    protected function casts(): array
    {
        return [
            'photos' => 'array',
            'incident_at' => 'datetime',
        ];
    }

    public function rule(): BelongsTo
    {
        return $this->belongsTo(Rule::class);
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }

    public function violator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'violator_id');
    }

    public function pointLogs(): HasMany
    {
        return $this->hasMany(PointLog::class);
    }
}
