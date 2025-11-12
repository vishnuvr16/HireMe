<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Question;

class QuestionController extends Controller
{
    /**
     * Get all questions for a specific field and difficulty.
     */
    public function getQuestionsByFieldAndDifficulty(Request $request, $fieldId, $difficultyId)
    {
        $questions = Question::where('field_id', $fieldId)
            ->where('difficulty_id', $difficultyId)
            ->get();

        if ($questions->isEmpty()) {
            return response()->json(['message' => 'No questions found'], 404);
        }

        return response()->json(['questions' => $questions]);
    }
}
