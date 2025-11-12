<?php

namespace App\Models;

use App\Models\Interview;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Feedback extends Model
{
    use HasFactory;
    protected $table = 'feedbacks';
    
    protected $fillable = [
        'interview_id',
        'score',
        'remarks',
        'code_submission',
        'technical_skills',
        'communication_skills',
        'problem_solving',
        'culture_fit',
        'recommendation',
    ];

    public function interview()
    {
        return $this->belongsTo(Interview::class);
    }
}
