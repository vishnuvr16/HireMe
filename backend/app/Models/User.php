<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable , HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role'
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
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function profile()
    {
        return $this->hasOne(Profile::class);
    }

    public function availability()
    {
        return $this->hasMany(Availability::class, 'interviewer_id');
    }

    public function candidateInterviews()
    {
        return $this->hasMany(Interview::class, 'candidate_id');
    }

    public function interviewerInterviews()
    {
        return $this->hasMany(Interview::class, 'interviewer_id');
    }

    public function codingQuestions()
    {
        return $this->hasMany(CodingQuestion::class, 'created_by');
    }

    public function isAdmin()
    {
        return $this->role === 'admin';
    }

    public function isInterviewer()
    {
        return $this->role === 'interviewer';
    }

    public function isCandidate()
    {
        return $this->role === 'candidate';
    }
}
