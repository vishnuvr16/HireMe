<?php

namespace App\Http\Controllers;

use App\Models\Availability;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AvailabilityController extends Controller
{
  /**
   * Display a listing of the resource.
   *
   * @return \Illuminate\Http\JsonResponse
   */
  public function index(Request $request)
{
    $user = $request->user();
    $date = $request->query('date');
    $interviewerId = $request->query('interviewer_id');

    // Start with the base query
    $query = Availability::where('is_booked', false);

    if ($date) {
        $query->where('date', $date);
    }

    if ($interviewerId) {
        $query->where('interviewer_id', $interviewerId);
    }

    // If the user is an interviewer, exclude their own slots
    if ($user->isInterviewer()) {
        $query->where('interviewer_id', '!=', $user->id);
    }

    $availability = $query->orderBy('date')
        ->orderBy('start_time')
        ->with('interviewer:id,name,email')
        ->get();

    return response()->json([
        'availability' => $availability,
    ]);
}

//   all availabilites
public function unbookedAvailabilities(Request $request)
{
    $date = $request->query('date');

    $query = Availability::where('is_booked', false);

    if ($date) {
        $query->where('date', $date);
    }

    $availability = $query->orderBy('date')
        ->orderBy('start_time')
        ->with('interviewer:id,name,email')
        ->get();

    return response()->json([
        'availability' => $availability,
    ]);
}


  /**
   * Store a newly created resource in storage.
   *
   * @param  \Illuminate\Http\Request  $request
   * @return \Illuminate\Http\JsonResponse
   */
  public function store(Request $request)
    {
    $user = $request->user();

    // Only interviewers can create availability
    if (!$user->isInterviewer()) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    $validator = Validator::make($request->all(), [
        'date' => 'required|date|after_or_equal:today',
        'start_time' => 'required|date_format:H:i',
        'end_time' => 'required|date_format:H:i|after:start_time',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    // Parse the start and end times
    $startTime = Carbon::parse($request->start_time);
    $endTime = Carbon::parse($request->end_time);
    
    // Calculate the duration in minutes
    $durationMinutes = $startTime->diffInMinutes($endTime);
    
    // Create availability slots in 1-hour increments
    $availabilities = [];
    $currentStart = $startTime->copy();
    
    while ($currentStart->diffInMinutes($endTime) >= 60) {
        $currentEnd = $currentStart->copy()->addHour();
        
        $availability = Availability::create([
            'interviewer_id' => $user->id,
            'date' => $request->date,
            'start_time' => $currentStart->format('H:i'),
            'end_time' => $currentEnd->format('H:i'),
            'is_booked' => false,
        ]);
        
        $availabilities[] = $availability;
        $currentStart->addHour();
    }
    
    return response()->json([
        'message' => 'Availability created successfully',
        'availabilities' => $availabilities,
    ], 201);

    }

    public function storeBulk(Request $request)
{
    $user = $request->user();

    // Only interviewers can create availability
    if (!$user->isInterviewer()) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    // Validate the request
    $validator = Validator::make($request->all(), [
        'slots' => 'required|array|min:1',
        'slots.*.date' => 'required|date|after_or_equal:today',
        'slots.*.start_time' => 'required|date_format:H:i',
        'slots.*.end_time' => 'required|date_format:H:i|after:slots.*.start_time',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    // Create all availability slots
    $availabilities = [];
    foreach ($request->slots as $slot) {
        $availability = Availability::create([
            'interviewer_id' => $user->id,
            'date' => $slot['date'],
            'start_time' => $slot['start_time'],
            'end_time' => $slot['end_time'],
            'is_booked' => false,
        ]);
        
        $availabilities[] = $availability;
    }

    return response()->json([
        'message' => 'Availabilities created successfully',
        'availabilities' => $availabilities,
    ], 201);
}
  
//   display the specified resource
  public function show($id)
  {
      $availability = Availability::with('interviewer:id,name,email')->findOrFail($id);

      return response()->json([
          'availability' => $availability,
      ]);
  }

//    Update the specified resource in storage.
  public function update(Request $request, $id)
  {
      $user = $request->user();
      $availability = Availability::findOrFail($id);

      // Only the interviewer who created the availability can update it
      if ($availability->interviewer_id !== $user->id) {
          return response()->json([
              'message' => 'Unauthorized',
          ], 403);
      }

      // Cannot update if already booked
      if ($availability->is_booked) {
          return response()->json([
              'message' => 'Cannot update a booked availability',
          ], 400);
      }

      $validator = Validator::make($request->all(), [
          'date' => 'required|date|after_or_equal:today',
          'start_time' => 'required|date_format:H:i',
          'end_time' => 'required|date_format:H:i|after:start_time',
      ]);

      if ($validator->fails()) {
          return response()->json(['errors' => $validator->errors()], 422);
      }

      $availability->update([
          'date' => $request->date,
          'start_time' => $request->start_time,
          'end_time' => $request->end_time,
      ]);

      return response()->json([
          'message' => 'Availability updated successfully',
          'availability' => $availability,
      ]);
  }

//   Remove the specified resource from storage.
  public function destroy(Request $request, $id)
  {
      $user = $request->user();
      $availability = Availability::findOrFail($id);

      // Only the interviewer who created the availability can delete it
      if ($availability->interviewer_id !== $user->id) {
          return response()->json([
              'message' => 'Unauthorized',
          ], 403);
      }

      // Cannot delete if already booked
      if ($availability->is_booked) {
          return response()->json([
              'message' => 'Cannot delete a booked availability',
          ], 400);
      }

      $availability->delete();

      return response()->json([
          'message' => 'Availability deleted successfully',
      ]);
  }
}

