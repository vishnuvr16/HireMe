<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Message extends Model
{

    use HasFactory;

    protected $fillable = [
        'interview_id',
        'sender_id',
        'message',
    ];

    /**
     * Get the interview that owns the message.
     */
    public function interview()
    {
        return $this->belongsTo(Interview::class);
    }

    /**
     * Get the user that sent the message.
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}
