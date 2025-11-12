<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Availability extends Model
{
    protected $fillable = [
        'interviewer_id',
        'date',
        'start_time',
        'end_time',
        'is_booked',
    ];

    protected $casts = [
        'date' => 'date',
        'is_booked' => 'boolean',
    ];

    // get the interviewer that owns availability
    public function interviewer()
    {
        return $this->belongsTo(User::class, 'interviewer_id');
    }
}
