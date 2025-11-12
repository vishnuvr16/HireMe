<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Interview;
use App\Models\Feedback;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    /** Get all users.     */
    public function users(Request $request)
{
    $user = $request->user();

    // Only admins can access this endpoint
    if (!$user->isAdmin()) {
        return response()->json([
            'message' => 'Unauthorized',
        ], 403);
    }

    // Get parameters from query
    $role = $request->query('role');
    $search = $request->query('search');
    $page = $request->query('page', 1); 
    $perPage = $request->query('per_page', 10);

    // Fetch users with optional filtering
    $query = User::with('profile');

    // Apply role filter if provided
    if ($role) {
        $query->where('role', $role);
    }

    // Apply search filter if provided
    if ($search) {
        $query->where(function($q) use ($search) {
            $q->where('name', 'LIKE', "%{$search}%")
              ->orWhere('email', 'LIKE', "%{$search}%");
        });
    }

    // Paginate results
    $users = $query->paginate($perPage, ['*'], 'page', $page);

    return response()->json([
        'users' => $users->items(),
        'current_page' => $users->currentPage(),
        'last_page' => $users->lastPage(),
        'per_page' => $users->perPage(),
        'total' => $users->total(),
    ]);
}

    /** Create a new user.*/
    public function createUser(Request $request)
    {
        $user = $request->user();

        // Only admins can access this endpoint
        if (!$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'required|string|in:candidate,interviewer,admin',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $newUser = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
        ]);

        // Create an empty profile for the user
        $newUser->profile()->create([]);

        return response()->json([
            'message' => 'User created successfully',
            'user' => $newUser,
        ], 201);
    }

    // get user by date
    public function getUser(Request $request,$id) {
        $user = $request->user();

        if (!$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $userDetails = User::findOrFail($id);

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $userDetails,
        ]);

    }

    /** Update a user.*/
    public function updateUser(Request $request, $id)
    {
        $user = $request->user();

        // Only admins can access this endpoint
        if (!$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $userToUpdate = User::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $id,
            'role' => 'required|string|in:candidate,interviewer,admin',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $userToUpdate->update([
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
        ]);

        // Update password if provided
        if ($request->has('password') && !empty($request->password)) {
            $userToUpdate->update([
                'password' => Hash::make($request->password),
            ]);
        }

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $userToUpdate,
        ]);
    }

    // Delete a user
    public function deleteUser(Request $request, $id)
    {
        $user = $request->user();

        // Only admins can access this endpoint
        if (!$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $userToDelete = User::findOrFail($id);

        // Cannot delete yourself
        if ($userToDelete->id === $user->id) {
            return response()->json([
                'message' => 'Cannot delete your own account',
            ], 400);
        }

        $userToDelete->delete();

        return response()->json([
            'message' => 'User deleted successfully',
        ]);
    }

    // Get dashboard statistics
    public function statistics(Request $request)
    {
        $user = $request->user();

        // Only admins can access this endpoint
        if (!$user->isAdmin()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $totalUsers = User::count();
        $totalCandidates = User::where('role', 'candidate')->count();
        $totalInterviewers = User::where('role', 'interviewer')->count();
        $totalInterviews = Interview::count();
        $completedInterviews = Interview::where('status', 'completed')->count();
        $upcomingInterviews = Interview::where('status', 'scheduled')
            ->where('date', '>=', now()->toDateString())
            ->count();
        $averageScore = Feedback::avg('score');

        return response()->json([
            'statistics' => [
                'total_users' => $totalUsers,
                'total_candidates' => $totalCandidates,
                'total_interviewers' => $totalInterviewers,
                'total_interviews' => $totalInterviews,
                'completed_interviews' => $completedInterviews,
                'upcoming_interviews' => $upcomingInterviews,
                'average_score' => $averageScore,
            ],
        ]);
    }
}

