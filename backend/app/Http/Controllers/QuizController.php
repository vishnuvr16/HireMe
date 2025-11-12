<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Field;
use App\Models\DifficultyLevel;
use App\Models\Question;
use App\Models\QuizAttempt;

class QuizController extends Controller
{
    public function getQuiz(Request $request)
    {
        $difficultyId = $request->query('difficulty_id');

        // Fetch a random field (change this logic as per your requirement)
        $field = Field::inRandomOrder()->first();

        if (!$field) {
            return response()->json(['error' => 'No fields available'], 404);
        }

        // Fetch difficulty level
        $difficulty = DifficultyLevel::find($difficultyId);

        if (!$difficulty) {
            return response()->json(['error' => 'Invalid difficulty level'], 400);
        }

        // Create an attempt record (assuming user_id is available)
        $attempt = QuizAttempt::create([
            'user_id' => auth()->id(), // Assuming user authentication
            'field_id' => $field->id,
            'difficulty_id' => $difficultyId,
            'score' => 0,
            'total_questions' => 5,
            'is_valid' => 1,
        ]);

        // Fetch 5 random questions from the given difficulty and field
        $questions = Question::where('field_id', $field->id)
            ->where('difficulty_id', $difficultyId)
            ->inRandomOrder()
            ->limit(5)
            ->get(['id', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d']);

        // Response Format
        return response()->json([
            'data' => [
                'field_name' => $field->name,
                'difficulty_name' => $difficulty->name,
                'attempt_id' => $attempt->id,
                'questions' => $questions,
            ]
        ]);
    }
}
