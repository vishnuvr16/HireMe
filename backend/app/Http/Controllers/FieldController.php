<?php

namespace App\Http\Controllers;

use App\Models\Field;
use Illuminate\Http\Request;

class FieldController extends Controller
{
    // get all fields for a specific domain id
    public function getFieldsbyDomain($domainId) {
        $fields = Field::where('domain_id',$domainId)->get();

        return response()->json($fields);
    }

    // get field by id
    public function getFieldById($fieldId) {
        $field = Field::where('id',$fieldId)->get();

        return response()->json($field);
    }
}
