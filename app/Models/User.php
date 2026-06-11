<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'age',
        'department',
        'position',
        'photo',
        'points',
        'role',
        'password',
        'company_tutorial_completed',
        'user_tutorial_completed',
        'admin_tutorial_completed',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'age' => 'integer',
            'points' => 'integer',
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'company_tutorial_completed' => 'boolean',
            'user_tutorial_completed' => 'boolean',
            'admin_tutorial_completed' => 'boolean',
        ];
    }

    public function reportedViolations(): HasMany
    {
        return $this->hasMany(Violation::class, 'reporter_id');
    }

    public function violatedRecords(): HasMany
    {
        return $this->hasMany(Violation::class, 'violator_id');
    }

    public function pointLogs(): HasMany
    {
        return $this->hasMany(PointLog::class);
    }

    public function roomMemberships(): HasMany
    {
        return $this->hasMany(RoomMember::class);
    }

    public function rooms(): BelongsToMany
    {
        return $this->belongsToMany(Room::class, 'room_members')
            ->withPivot(['role', 'joined_at'])
            ->withTimestamps();
    }
}
