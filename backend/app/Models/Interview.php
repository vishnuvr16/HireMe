<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Interview extends Model
{
  use HasFactory;

  /**
   * The attributes that are mass assignable.
   *
   * @var array<int, string>
   */
  protected $fillable = [
      'candidate_id',
      'interviewer_id',
      'title',
      'field',
      'level',
      'date',
      'start_time',
      'end_time',
      'status',
      'notes',
      'code',
      'code_language',
      'current_question_id'
  ];

  /**
   * The attributes that should be cast.
   *
   * @var array<string, string>
   */
  protected $casts = [
      'date' => 'date',
  ];

  /**
   * Get the candidate associated with the interview.
   */
  public function candidate()
  {
      return $this->belongsTo(User::class, 'candidate_id');
  }

  /**
   * Get the interviewer associated with the interview.
   */
  public function interviewer()
  {
      return $this->belongsTo(User::class, 'interviewer_id');
  }

  /**
   * Get the feedback for the interview.
   */
  public function feedback()
  {
      return $this->hasOne(Feedback::class);
  }

  /**
   * Get the messages for the interview.
   */
  public function messages()
  {
      return $this->hasMany(Message::class);
  }

  /**
   * Get the coding questions for the interview.
   */
  public function codingQuestions()
  {
      return $this->belongsToMany(CodingQuestion::class);
  }
  
  /**
   * Get the current question for the interview.
   */
  public function currentQuestion()
  {
      return $this->belongsTo(CodingQuestion::class, 'current_question_id');
  }
}

