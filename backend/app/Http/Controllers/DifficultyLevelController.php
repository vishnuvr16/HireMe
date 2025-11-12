<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\DifficultyLevel;

class DifficultyLevelController extends Controller
{
    public function getAllLevels() {
        $levels = DifficultyLevel::all();

        return response()->json($levels);
    }
}
