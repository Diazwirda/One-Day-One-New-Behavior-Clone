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
        'violator_ids',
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
            'violator_ids' => 'array',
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

    public function getViolatorsAttribute()
    {
        $ids = $this->violator_ids ?: [$this->violator_id];
        $ids = array_values(array_unique(array_filter(array_map('intval', $ids))));

        if (empty($ids)) {
            return collect();
        }

        return User::query()
            ->whereIn('id', $ids)
            ->get(['id', 'name', 'department', 'photo'])
            ->sortBy(fn (User $user) => array_search((int) $user->id, $ids, true))
            ->values();
    }

    public function pointLogs(): HasMany
    {
        return $this->hasMany(PointLog::class);
    }
}
