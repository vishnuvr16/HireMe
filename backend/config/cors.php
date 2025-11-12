<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'], 
    'allowed_origins' => ['http://localhost:5173'], 
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'allowed_origins_patterns' => [],
    'max_age' => 0,
    'supports_credentials' => true,
];
