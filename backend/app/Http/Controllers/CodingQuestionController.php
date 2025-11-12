<?php

namespace App\Http\Controllers;

use App\Models\CodingQuestion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CodingQuestionController extends Controller
{
    // Display a listing of the resource.
    public function index(Request $request)
    {
        $user = $request->user();

        // Filter by difficulty if provided
        $difficulty = $request->query('difficulty');
        $language = $request->query('language');

        $query = CodingQuestion::query();

        if ($difficulty) {
            $query->where('difficulty', $difficulty);
        }

        if ($language) {
            $query->where('language', $language);
        }

        // If not an admin, only show questions created by the user
        if (!$user->isAdmin() && $user->isInterviewer()) {
            $query->where('created_by', $user->id);
        }

        $questions = $query->with('creator:id,name')->get();

        return response()->json([
            'questions' => $questions,
        ]);
    }

    // /Store a newly created resource in storage.
    public function store(Request $request)
    {
        $user = $request->user();

        // Only interviewers and admins can create coding questions
        if (!$user->isInterviewer() && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'difficulty' => 'required|string|in:easy,medium,hard',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $question = CodingQuestion::create([
            'title' => $request->title,
            'description' => $request->description,
            'difficulty' => $request->difficulty,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'Coding question created successfully',
            'question' => $question,
        ], 201);
    }

    // Display the specified resource.
    public function show($id)
    {
        $question = CodingQuestion::with('creator:id,name')->findOrFail($id);

        return response()->json([
            'question' => $question,
        ]);
    }

    //  Update the specified resource in storage.
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $question = CodingQuestion::findOrFail($id);

        // Only the creator or an admin can update the question
        if ($question->created_by !== $user->id && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'difficulty' => 'required|string|in:easy,medium,hard',
            'language' => 'required|string',
            'starter_code' => 'nullable|string',
            'test_cases' => 'nullable|string',
            'solution' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $question->update([
            'title' => $request->title,
            'description' => $request->description,
            'difficulty' => $request->difficulty,
            'language' => $request->language,
            'starter_code' => $request->starter_code,
            'test_cases' => $request->test_cases,
            'solution' => $request->solution,
        ]);

        return response()->json([
            'message' => 'Coding question updated successfully',
            'question' => $question,
        ]);
    }

//    Remove the specified resource from storage.
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $question = CodingQuestion::findOrFail($id);

        // Only the creator or an admin can delete the question
        if ($question->created_by !== $user->id && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $question->delete();

        return response()->json([
            'message' => 'Coding question deleted successfully',
        ]);
    }
}

