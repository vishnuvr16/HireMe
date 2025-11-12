<?php

namespace App\Http\Controllers;
use App\Models\Domain;


use Illuminate\Http\Request;

class DomainController extends Controller
{
    public function getAllDomains() {
        $domains = Domain::all();
        return response()->json($domains);
    }

    public function getDomainById($id){
        $domain = Domain::where('id',$id)->get();

        return response()->json($domain);
    }
}
