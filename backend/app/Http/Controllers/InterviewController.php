<?php

namespace App\Http\Controllers;

use App\Models\Interview;
use App\Models\Availability;
use App\Models\User;
use App\Models\CodingQuestion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class InterviewController extends Controller
{
 //Display a listing of the resource.
public function index(Request $request)
{
    $user = $request->user();
    $interviews = [];

    if ($user->isAdmin()) {
        // Admins see all interviews
        $interviews = Interview::with(['candidate:id,name', 'interviewer:id,name'])
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();
    } elseif ($user->isInterviewer()) {
        // Interviewers see their interviews
        $interviews = $user->interviewerInterviews()
            ->with(['candidate:id,name'])
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();
    } else {
        // Candidates see their interviews
        $interviews = $user->candidateInterviews()
            ->with(['interviewer:id,name'])
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();
    }

    return response()->json([
        'interviews' => $interviews,
    ]);
}

// Store a newly created resource in storage.
public function store(Request $request)
{
    $user = $request->user();

    // Only candidates can schedule interviews
    if (!$user->isCandidate() && !$user->isAdmin()) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    $validator = Validator::make($request->all(), [
        'availability_id' => 'required|exists:availabilities,id',
        'field' => 'required|string',
        'level' => 'required|string|in:entry,junior,mid,senior',
        'title' => 'required|string|max:255',
        'notes' => 'nullable|string',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    $availability = Availability::findOrFail($request->availability_id);

    // Check if the availability is already booked
    if ($availability->is_booked) {
        return response()->json([
            'message' => 'This time slot is already booked',
        ], 400);
    }

    // Create the interview
    $interview = Interview::create([
        'candidate_id' => $user->isAdmin() ? $request->candidate_id : $user->id,
        'interviewer_id' => $availability->interviewer_id,
        'title' => $request->title,
        'field' => $request->field,
        'level' => $request->level,
        'date' => $availability->date,
        'start_time' => $availability->start_time,
        'end_time' => $availability->end_time,
        'status' => 'scheduled',
        'notes' => $request->notes,
    ]);

    // Mark the availability as booked
    $availability->update(['is_booked' => true]);

    return response()->json([
        'message' => 'Interview scheduled successfully',
        'interview' => $interview->load(['candidate:id,name', 'interviewer:id,name']),
    ], 201);
}

 //Display the specified resource.
public function show(Request $request, $id)
{
    $user = $request->user();
    $interview = Interview::with(['candidate:id,name', 'interviewer:id,name', 'feedback', 'messages', 'currentQuestion'])
        ->findOrFail($id);

    // Check if the user is authorized to view this interview
    if (!$user->isAdmin() && $interview->candidate_id !== $user->id && $interview->interviewer_id !== $user->id) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    // Check if the interview is within 10 minutes of starting
    $interviewDate = Carbon::parse($interview->date);
    $interviewTime = Carbon::parse($interview->start_time);
    $interviewDateTime = Carbon::create(
        $interviewDate->year,
        $interviewDate->month,
        $interviewDate->day,
        $interviewTime->hour,
        $interviewTime->minute,
        0
    );
    
    $now = Carbon::now();
    $canJoin = $now->diffInMinutes($interviewDateTime, false) <= 10 && $now->diffInMinutes($interviewDateTime, false) >= -60;

    return response()->json([
        'interview' => $interview,
        'canJoin' => $canJoin
    ]);
}

    //Update the specified resource in storage.
public function update(Request $request, $id)
{
    $user = $request->user();
    $interview = Interview::findOrFail($id);

    // Only admins, the interviewer, or the candidate can update the interview
    if (!$user->isAdmin() && $interview->interviewer_id !== $user->id && $interview->candidate_id !== $user->id) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    $validator = Validator::make($request->all(), [
        'status' => 'nullable|string|in:scheduled,in_progress,completed,cancelled',
        'notes' => 'nullable|string',
        'code' => 'nullable|string',
        'code_language' => 'nullable|string|in:java,c,cpp,python,javascript',
        'current_question_id' => 'nullable|exists:coding_questions,id',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    $updateData = [];
    
    if ($request->has('status')) {
        $updateData['status'] = $request->status;
    }
    
    if ($request->has('notes')) {
        $updateData['notes'] = $request->notes;
    }
    
    if ($request->has('code')) {
        $updateData['code'] = $request->code;
    }
    
    if ($request->has('code_language')) {
        $updateData['code_language'] = $request->code_language;
    }
    
    if ($request->has('current_question_id')) {
        $updateData['current_question_id'] = $request->current_question_id;
    }

    $interview->update($updateData);

    return response()->json([
        'message' => 'Interview updated successfully',
        'interview' => $interview,
    ]);
}

 //Remove the specified resource from storage.
public function destroy(Request $request, $id)
{
    $user = $request->user();
    $interview = Interview::findOrFail($id);

    // Only admins, the candidate, or the interviewer can cancel an interview
    if (!$user->isAdmin() && $interview->candidate_id !== $user->id && $interview->interviewer_id !== $user->id) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    // Cannot cancel a completed interview
    if ($interview->status === 'completed') {
        return response()->json([
            'message' => 'Cannot cancel a completed interview',
        ], 400);
    }

    // Update the availability to be available again
    Availability::where('interviewer_id', $interview->interviewer_id)
        ->where('date', $interview->date)
        ->where('start_time', $interview->start_time)
        ->where('end_time', $interview->end_time)
        ->update(['is_booked' => false]);

    $interview->update(['status' => 'cancelled']);

    return response()->json([
        'message' => 'Interview cancelled successfully',
    ]);
}

//  Get upcoming interviews.
public function upcoming(Request $request)
{
    $user = $request->user();
    $interviews = [];

    if ($user->isAdmin()) {
        // Admins see all upcoming interviews
        $interviews = Interview::where('date', '>=', now()->toDateString())
            ->whereIn('status', ['scheduled', 'in_progress'])
            ->with(['candidate:id,name', 'interviewer:id,name'])
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();
    } elseif ($user->isInterviewer()) {
        // Interviewers see their upcoming interviews
        $interviews = $user->interviewerInterviews()
            ->where('date', '>=', now()->toDateString())
            ->whereIn('status', ['scheduled', 'in_progress'])
            ->with(['candidate:id,name'])
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();
    } else {
        // Candidates see their upcoming interviews
        $interviews = $user->candidateInterviews()
            ->where('date', '>=', now()->toDateString())
            ->whereIn('status', ['scheduled', 'in_progress'])
            ->with(['interviewer:id,name'])
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();
    }

    // Add canJoin flag to each interview
    $now = Carbon::now();
    foreach ($interviews as $interview) {
        $interviewDate = Carbon::parse($interview->date);
        $interviewTime = Carbon::parse($interview->start_time);
        $interviewDateTime = Carbon::create(
            $interviewDate->year,
            $interviewDate->month,
            $interviewDate->day,
            $interviewTime->hour,
            $interviewTime->minute,
            0
        );
        
        $interview->canJoin = $now->diffInMinutes($interviewDateTime, false) <= 10 && $now->diffInMinutes($interviewDateTime, false) >= -60;
    }

    return response()->json([
        'interviews' => $interviews,
    ]);
}

//Submit code for an interview.
public function submitCode(Request $request, $id)
{
    $user = $request->user();
    $interview = Interview::findOrFail($id);

    // Only the candidate can submit code
    if ($interview->candidate_id !== $user->id && !$user->isAdmin()) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    $validator = Validator::make($request->all(), [
        'code' => 'required|string',
        'language' => 'required|string|in:java,c,cpp,python,javascript',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    $interview->update([
        'code' => $request->code,
        'code_language' => $request->language,
    ]);

    return response()->json([
        'message' => 'Code submitted successfully',
        'interview' => $interview,
    ]);
}
    //  Set the current question for an interview.
public function setQuestion(Request $request, $id)
{
    $user = $request->user();
    $interview = Interview::findOrFail($id);

    // Only the interviewer can set a question
    if ($interview->interviewer_id !== $user->id && !$user->isAdmin()) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    $validator = Validator::make($request->all(), [
        'question_id' => 'required|exists:coding_questions,id',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    $interview->update([
        'current_question_id' => $request->question_id,
    ]);

    return response()->json([
        'message' => 'Question set successfully',
        'interview' => $interview->load('currentQuestion'),
    ]);
}

    // Execute code for an interview.
public function executeCode(Request $request)
{
    $validator = Validator::make($request->all(), [
        'code' => 'required|string',
        'language' => 'required|string|in:java,c,cpp,python,javascript',
        'input' => 'nullable|string',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    $output = "Code execution is simulated. In production, this would connect to a secure code execution service.";
    
    if ($request->language === 'python') {
        $output .= "\n\nExample Python output:\n";
        $output .= "Hello, world!\n";
        if (strpos($request->code, 'print') !== false) {
            $output .= "Your print statement would execute here.";
        }
    }

    return response()->json([
        'output' => $output,
        'execution_time' => '0.05s',
        'memory_used' => '8.2 MB',
    ]);
}

// Check if user can join an interview.
public function canJoin(Request $request, $id)
{
    $user = $request->user();
    $interview = Interview::findOrFail($id);

    // Check if the user is authorized to join this interview
    if (!$user->isAdmin() && $interview->candidate_id !== $user->id && $interview->interviewer_id !== $user->id) {
        return response()->json([
            'message' => 'Unauthorized',
            'canJoin' => false
        ], 403);
    }

    // Parse interview date and time properly
    $dateOnly = Carbon::parse($interview->date)->format('Y-m-d');
    $interviewDateTime = Carbon::createFromFormat('Y-m-d H:i:s', $dateOnly . ' ' . $interview->start_time);
    $endTime = Carbon::createFromFormat('Y-m-d H:i:s', $dateOnly . ' ' . $interview->end_time);

    $now = Carbon::now();

    // Allow joining from 10 minutes before start_time until end_time or until interview is completed
    $canJoin = ($now->greaterThanOrEqualTo($interviewDateTime->copy()->subMinutes(10)) && $now->lessThanOrEqualTo($endTime)) 
                || $interview->status === 'completed';

    return response()->json([
        'canJoin' => $canJoin,
        'interview' => $interview,
        'currentTime' => $now->toDateTimeString(),
        'interviewStartTime' => $interviewDateTime->toDateTimeString(),
        'interviewEndTime' => $endTime->toDateTimeString(),
        'minutesUntilStart' => $now->diffInMinutes($interviewDateTime, false),
        'minutesUntilEnd' => $now->diffInMinutes($endTime, false)
    ]);
}
    // Get past interviews (history).
    public function history(Request $request)
    {
        $user = $request->user();
        $interviews = [];

        if ($user->isAdmin()) {
            // Admins see all past interviews
            $interviews = Interview::where(function($query) {
                    $query->where('date', '<', now()->toDateString())
                        ->orWhere(function($q) {
                            $q->where('date', '=', now()->toDateString())
                                ->where('end_time', '<', now()->format('H:i:s'));
                        });
                })
                ->orWhere('status', 'completed')
                ->with(['candidate:id,name', 'interviewer:id,name'])
                ->orderBy('date', 'desc')
                ->orderBy('start_time', 'desc');
        } elseif ($user->isInterviewer()) {
            // Interviewers see their past interviews
            $interviews = $user->interviewerInterviews()
                ->where(function($query) {
                    $query->where('date', '<', now()->toDateString())
                        ->orWhere(function($q) {
                            $q->where('date', '=', now()->toDateString())
                                ->where('end_time', '<', now()->format('H:i:s'));
                        });
                })
                ->orWhere('status', 'completed')
                ->with(['candidate:id,name'])
                ->orderBy('date', 'desc')
                ->orderBy('start_time', 'desc');
        } else {
            // Candidates see their past interviews
            $interviews = $user->candidateInterviews()
                ->where(function($query) {
                    $query->where('date', '<', now()->toDateString())
                        ->orWhere(function($q) {
                            $q->where('date', '=', now()->toDateString())
                                ->where('end_time', '<', now()->format('H:i:s'));
                        });
                })
                ->orWhere('status', 'completed')
                ->with(['interviewer:id,name'])
                ->orderBy('date', 'desc')
                ->orderBy('start_time', 'desc');
        }

        return response()->json($interviews);
    }

    // Get statistics for admin dashboard.
    public function statistics(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }
        
        // Total interviews
        $totalInterviews = Interview::count();
        
        // Completed interviews
        $completedInterviews = Interview::where('status', 'completed')->count();
        
        // Scheduled interviews
        $scheduledInterviews = Interview::where('status', 'scheduled')->count();
        
        // Cancelled interviews
        $cancelledInterviews = Interview::where('status', 'cancelled')->count();
        
        // Interviews by field
        $interviewsByField = Interview::selectRaw('field, count(*) as count')
            ->groupBy('field')
            ->get();
        
        // Interviews by level
        $interviewsByLevel = Interview::selectRaw('level, count(*) as count')
            ->groupBy('level')
            ->get();
        
        // Recent interviews
        $recentInterviews = Interview::with(['candidate:id,name', 'interviewer:id,name'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();
        
        // Total users
        $totalUsers = User::count();
        
        // Users by role
        $usersByRole = User::selectRaw('role, count(*) as count')
            ->groupBy('role')
            ->get();
        
        return response()->json([
            'totalInterviews' => $totalInterviews,
            'completedInterviews' => $completedInterviews,
            'scheduledInterviews' => $scheduledInterviews,
            'cancelledInterviews' => $cancelledInterviews,
            'interviewsByField' => $interviewsByField,
            'interviewsByLevel' => $interviewsByLevel,
            'recentInterviews' => $recentInterviews,
            'totalUsers' => $totalUsers,
            'usersByRole' => $usersByRole,
        ]);
    }

    private function getInterviewDateTime($interview)
    {
        $date = Carbon::parse($interview->date);
        $time = Carbon::parse($interview->start_time);
        
        return Carbon::create(
            $date->year,
            $date->month,
            $date->day,
            $time->hour,
            $time->minute,
            0
        );
    }
}

