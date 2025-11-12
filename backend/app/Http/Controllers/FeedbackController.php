<?php

namespace App\Http\Controllers;

use App\Models\Feedback;
use App\Models\Interview;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FeedbackController extends Controller
{
    // Store a newly created resource in storage.
    public function store(Request $request)
    {
        $user = $request->user();
        $interview = Interview::findOrFail($request->interview_id);

        // Only the interviewer can provide feedback
        if ($interview->interviewer_id !== $user->id && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        // Check if feedback already exists
        if ($interview->feedback) {
            return response()->json([
                'message' => 'Feedback already exists for this interview',
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'interview_id' => 'required|exists:interviews,id',
            'score' => 'required|integer|min:1|max:10',
            'remarks' => 'required|string',
            'code_submission' => 'nullable|string',
            'technical_skills' => 'nullable|integer|min:1|max:10',
            'communication_skills' => 'nullable|integer|min:1|max:10',
            'problem_solving' => 'nullable|integer|min:1|max:10',
            'culture_fit' => 'nullable|integer|min:1|max:10',
            'recommendation' => 'nullable|string|in:hire,consider,reject',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $feedback = Feedback::create([
            'interview_id' => $request->interview_id,
            'score' => $request->score,
            'remarks' => $request->remarks,
            'code_submission' => $request->code_submission,
            'technical_skills' => $request->technical_skills,
            'communication_skills' => $request->communication_skills,
            'problem_solving' => $request->problem_solving,
            'culture_fit' => $request->culture_fit,
            'recommendation' => $request->recommendation,
        ]);

        // Update the interview status to completed
        $interview->update(['status' => 'completed']);

        return response()->json([
            'message' => 'Feedback submitted successfully',
            'feedback' => $feedback,
        ], 201);
    }

    // Display the specified resource.
    public function getByInterview(Request $request, $interview_id)
{
    $user = $request->user();

    // Fetch feedback based on interview_id
    $feedback = Feedback::with('interview')->where('interview_id', $interview_id)->first();

    // If no feedback found, return a 404 response
    if (!$feedback) {
        return response()->json([
            'message' => 'Feedback not found',
        ], 404);
    }

    $interview = $feedback->interview;

    // Check if the user is authorized to view this feedback
    if (!$user->isAdmin() && $interview->candidate_id !== $user->id && $interview->interviewer_id !== $user->id) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    return response()->json([
        'feedback' => $feedback,
    ]);
}


    //  Update the specified resource in storage.
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $feedback = Feedback::with('interview')->findOrFail($id);
        $interview = $feedback->interview;

        // Only the interviewer who provided the feedback can update it
        if ($interview->interviewer_id !== $user->id && !$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'score' => 'required|integer|min:1|max:10',
            'remarks' => 'required|string',
            'code_submission' => 'nullable|string',
            'technical_skills' => 'nullable|integer|min:1|max:10',
            'communication_skills' => 'nullable|integer|min:1|max:10',
            'problem_solving' => 'nullable|integer|min:1|max:10',
            'culture_fit' => 'nullable|integer|min:1|max:10',
            'recommendation' => 'nullable|string|in:hire,consider,reject',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $feedback->update([
            'score' => $request->score,
            'remarks' => $request->remarks,
            'code_submission' => $request->code_submission,
            'technical_skills' => $request->technical_skills,
            'communication_skills' => $request->communication_skills,
            'problem_solving' => $request->problem_solving,
            'culture_fit' => $request->culture_fit,
            'recommendation' => $request->recommendation,
        ]);

        return response()->json([
            'message' => 'Feedback updated successfully',
            'feedback' => $feedback,
        ]);
    }
}

