<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuizAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'field_id',
        'difficulty_id',
        'score',
        'total_questions',
        'is_valid',
    ];

    public function field()
    {
        return $this->belongsTo(Field::class);
    }

    public function difficulty()
    {
        return $this->belongsTo(Difficulty::class);
    }
}
