<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Interview;

class WebRTCController extends Controller
{
    /**
     * Execute code for an interview.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function executeCode(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
            'language' => 'required|string|in:javascript,python,java,cpp,c',
            'input' => 'nullable|string',
        ]);

        $code = $request->code;
        $language = $request->language;
        $input = $request->input;

        // For security, we'll use a sandboxed execution service
        // This is a simplified example - in production, use a secure execution service
        try {
            $result = $this->executeCodeInSandbox($code, $language, $input);

            return response()->json([
                'output' => $result['output'],
                'error' => $result['error'],
                'execution_time' => $result['execution_time'],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Code execution failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Execute code in a sandboxed environment.
     * 
     * @param string $code
     * @param string $language
     * @param string|null $input
     * @return array
     */
    use Illuminate\Support\Facades\Http;

private function executeCodeInSandbox($code, $language, $input = null)
{
    $apiUrl = "https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&wait=true";
    $apiKey = "a4db00cfc7msh7ecf97c43a881f2p17f10djsnd50be460890f"; 

    $data = [
        "language_id" => $this->getLanguageId($language),
        "source_code" => $code,
        "stdin" => $input,
    ];

    $response = Http::withHeaders([
        "X-RapidAPI-Key" => $apiKey,
        "X-RapidAPI-Host" => "judge0-ce.p.rapidapi.com",
        "Content-Type" => "application/json",
    ])->post($apiUrl, $data);

    return $response->json();
}

}