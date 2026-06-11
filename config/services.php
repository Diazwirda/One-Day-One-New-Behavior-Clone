<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'slimrich' => [
        'enabled' => env('SLIMRICH_AUTH_ENABLED', false),
        'allow_local_admin_login' => env('SLIMRICH_ALLOW_LOCAL_ADMIN_LOGIN', true),
        'base_url' => env('SLIMRICH_BASE_URL', ''),
        'app_key' => env('SLIMRICH_APP_KEY', ''),
        'app_secret' => env('SLIMRICH_APP_SECRET', ''),
        'timeout' => env('SLIMRICH_TIMEOUT', 12),
    ],

    'bunny' => [
        'api_url' => env('BUNNY_API_URL', ''),
        'pull_url' => env('BUNNY_PULL_URL', ''),
        'api_key' => env('BUNNY_API_KEY', ''),
    ],

    'google' => [
        'client_id'     => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect'      => env('GOOGLE_REDIRECT_URI', '/auth/google/callback'),
    ],

];
