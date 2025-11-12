<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ProfileController extends Controller
{
    //Update the user's profile.
    public function update(Request $request)
    {
        $user = $request->user();
        $profile = $user->profile;

        $validator = Validator::make($request->all(), [
            'skills' => 'nullable|string',
            'experience' => 'nullable|string',
            'resume' => 'nullable|file|mimes:pdf,doc,docx|max:2048',
            'field_of_interest' => 'nullable|string',
            'expertise_level' => 'nullable|string|in:entry,junior,mid,senior',
            'bio' => 'nullable|string',
            'phone' => 'nullable|string',
            'location' => 'nullable|string',
            'github_url' => 'nullable|url',
            'linkedin_url' => 'nullable|url',
            'website' => 'nullable|url',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Handle resume upload
        if ($request->hasFile('resume')) {
            // Delete old resume if exists
            if ($profile->resume_path) {
                Storage::delete($profile->resume_path);
            }

            $path = $request->file('resume')->store('resumes');
            $profile->resume_path = $path;
        }

        // Update other fields
        $fields = [
            'skills', 'experience', 'field_of_interest', 'expertise_level',
            'bio', 'phone', 'location', 'github_url', 'linkedin_url', 'website'
        ];

        foreach ($fields as $field) {
            if ($request->has($field)) {
                $profile->$field = $request->$field;
            }
        }

        $profile->save();

        return response()->json([
            'message' => 'Profile updated successfully',
            'profile' => $profile,
        ]);
    }

    // Get the user's profile.
    public function show(Request $request)
    {
        $user = $request->user();
        $profile = $user->profile;

        return response()->json([
            'profile' => $profile,
        ]);
    }

    // get users along with their profiles
    public function getUsers(Request $request)
    {
        $users = User::with('profile')->paginate(10);

        return response()->json([
            'users' => $users->items(),
            'current_page' => $users->currentPage(),
            'last_page' => $users->lastPage(),
        ]);
    }

    // Download the user's resume.
    public function downloadResume($id)
    {
        $profile = Profile::findOrFail($id);

        if (!$profile->resume_path) {
            return response()->json([
                'message' => 'No resume found',
            ], 404);
        }

        return Storage::download($profile->resume_path);
    }
}

