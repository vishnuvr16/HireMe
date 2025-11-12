<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Profile extends Model
{
    protected $fillable = [
        'user_id',
        'skills',
        'experience',
        'resume_path',
        'field_of_interest',
        'expertise_level',
        'bio',
        'phone',
        'location',
        'github_url',
        'linkedin_url',
        'website',
    ];

    // get the user that owns the profile
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
