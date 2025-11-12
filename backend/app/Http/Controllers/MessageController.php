<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\Interview;
use App\Events\MessageSent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
  
    // Display a listing of the resource.
  public function index(Request $request, $interviewId)
  {
      $user = $request->user();
      $interview = Interview::findOrFail($interviewId);

      // Check if the user is authorized to view messages for this interview
      if (!$user->isAdmin() && $interview->candidate_id !== $user->id && $interview->interviewer_id !== $user->id) {
          return response()->json([
              'message' => 'Unauthorized',
          ], 403);
      }

      $messages = Message::where('interview_id', $interviewId)
          ->with('sender:id,name')
          ->orderBy('created_at')
          ->get();

      return response()->json([
          'messages' => $messages,
      ]);
  }

  //Store a newly created resource in storage.
  public function store(Request $request)
  {
      $user = $request->user();
      $interview = Interview::findOrFail($request->interview_id);

      // Check if the user is authorized to send messages for this interview
      if (!$user->isAdmin() && $interview->candidate_id !== $user->id && $interview->interviewer_id !== $user->id) {
          return response()->json([
              'message' => 'Unauthorized',
          ], 403);
      }

      $validator = Validator::make($request->all(), [
          'interview_id' => 'required|exists:interviews,id',
          'message' => 'required|string',
      ]);

      if ($validator->fails()) {
          return response()->json(['errors' => $validator->errors()], 422);
      }

      $message = Message::create([
          'interview_id' => $request->interview_id,
          'sender_id' => $user->id,
          'message' => $request->message,
      ]);

      // Broadcast the message to all participants
      broadcast(new MessageSent($message))->toOthers();

      return response()->json([
          'message' => $message->load('sender:id,name'),
      ], 201);
  }
}

