<?php

namespace App\Http\Controllers;

use App\Models\Field;
use App\Models\Question;
use App\Models\UserAnswer;
use App\Models\QuizAttempt;
use Illuminate\Http\Request;
use App\Models\DifficultyLevel;

class QuizAttemptController extends Controller
{
    /**
     * Invalidate a quiz attempt
     */
    public function invalidateQuizAttempt(Request $request)
    {
        // Check if user is authenticated
        if (!auth()->check()) {
            return response()->json(['success' => false, 'message' => 'Not logged in'], 401);
        }

        // Validate the request data
        $request->validate([
            'attempt_id' => 'required|integer|exists:quiz_attempts,id',
        ]);

        // Find the attempt
        $attempt = QuizAttempt::find($request->attempt_id);

        if (!$attempt) {
            return response()->json(['success' => false, 'message' => 'Quiz attempt not found'], 404);
        }

        // Mark as invalid
        $attempt->is_valid = 0;
        $attempt->save();

        return response()->json(['success' => true, 'message' => 'Quiz attempt invalidated']);
    }

    public function processAnswers(Request $request)
    {
        // Check if user is authenticated
        if (!auth()->check()) {
            return response()->json(['success' => false, 'message' => 'Not logged in'], 401);
        }

        // Validate the request
        $request->validate([
            'attempt_id' => 'required|integer|exists:quiz_attempts,id',
            'answers'    => 'required|array',
            'answers.*.question_id' => 'required|integer|exists:questions,id',
            'answers.*.user_answer' => 'required|string|size:1',
        ]);

        $attemptId = $request->attempt_id;
        $answers = $request->answers;
        $correctCount = 0;

        foreach ($answers as $answer) {
            $question = Question::find($answer['question_id']);

            if (!$question) {
                continue;
            }

            // Check if the answer is correct
            $isCorrect = $question->correct_answer === strtoupper($answer['user_answer']) ? 1 : 0;
            if ($isCorrect) {
                $correctCount++;
            }

            // Store answer in the database
            UserAnswer::create([
                'attempt_id'  => $attemptId,
                'question_id' => $answer['question_id'],
                'user_answer' => strtoupper($answer['user_answer']),
                'is_correct'  => $isCorrect,
            ]);
        }

        // Update quiz attempt with the score
        $quizAttempt = QuizAttempt::find($attemptId);
        if ($quizAttempt) {
            $quizAttempt->score = $correctCount;
            $quizAttempt->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Answers processed successfully',
            'score' => $correctCount,
        ]);
    }

    public function getQuizAttempt($attemptId)
    {
        // Ensure user is logged in
        if (!auth()->check()) {
            return response()->json(['success' => false, 'message' => 'Not logged in'], 401);
        }

        // Fetch the quiz attempt
        $attempt = QuizAttempt::find($attemptId);

        $field = Field::find($attempt->field_id);
        $difficulty = DifficultyLevel::find($attempt->difficulty_id);

        if (!$attempt) {
            return response()->json(['success' => false, 'message' => 'Quiz attempt not found'], 404);
        }

        // Ensure the attempt belongs to the logged-in user
        if ($attempt->user_id !== auth()->id()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized access'], 403);
        }

        return response()->json([
            'success' => true,
            'attempt' => [
                'id' => $attempt->id,
                'user_id' => $attempt->user_id,
                'field_name' => $field->name,
                'difficulty_name' => $difficulty->name,
                'created_at' => $attempt->created_at,
                'is_valid' => $attempt->is_valid,
                'total_questions' => $attempt->total_questions,
            ]
        ]);
    }

    /**
     * Get user's submitted answers for a quiz attempt.
     */
    public function getUserAnswers($attemptId)
    {
        // Ensure user is logged in
        if (!auth()->check()) {
            return response()->json(['success' => false, 'message' => 'Not logged in'], 401);
        }

        // Check if the attempt exists
        $attempt = QuizAttempt::find($attemptId);
        if (!$attempt) {
            return response()->json(['success' => false, 'message' => 'Quiz attempt not found'], 404);
        }

        // Ensure the attempt belongs to the logged-in user
        if ($attempt->user_id !== auth()->id()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized access'], 403);
        }

        // Fetch user's answers for this attempt
        $userAnswers = UserAnswer::where('attempt_id', $attemptId)->get();

        return response()->json([
            'success' => true,
            'answers' => $userAnswers,
        ]);
    }
}
