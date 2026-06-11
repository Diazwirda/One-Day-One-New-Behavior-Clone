<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\JwtService;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class GoogleAuthController extends Controller
{
    /**
     * Redirect the user to Google's OAuth consent screen.
     * Called from the frontend by navigating to /api/auth/google/redirect.
     */
    public function redirect()
    {
        return Socialite::driver('google')
            ->with(['prompt' => 'select_account'])
            ->redirect();
    }

    /**
     * Handle the callback from Google after the user grants permission.
     * On success, redirects to the frontend SPA with a short-lived token
     * in the URL fragment so JavaScript can pick it up without exposing it
     * in server logs.
     */
    public function callback()
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (Throwable) {
            return redirect('/?google_error=auth_failed');
        }

        $email = strtolower(trim((string) ($googleUser->getEmail() ?? '')));

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return redirect('/?google_error=no_email');
        }

        $user = User::firstOrNew(['email' => $email]);

        if (!$user->exists) {
            $rawName = trim((string) ($googleUser->getName() ?? ''));
            $name = $rawName !== '' ? $rawName : Str::title(Str::before($email, '@'));

            $user->name     = $name;
            $user->email    = $email;
            $user->password = Hash::make(Str::random(48));
            $user->role     = 'reporter';
        }

        // Always sync the Google profile photo on login
        $user->photo = null; // We do not store external URLs – keep null for local avatar
        $user->save();

        $token = $this->tokenFor($user->fresh());

        // Redirect to the SPA; token is passed as a URL fragment (#) so it
        // is never sent to the server on subsequent requests.
        return redirect('/login#google_token=' . urlencode($token));
    }

    private function tokenFor(User $user): string
    {
        $now = now()->timestamp;

        return JwtService::make([
            'sub'   => $user->id,
            'email' => $user->email,
            'role'  => $user->role,
            'iat'   => $now,
            'exp'   => $now + (60 * 60 * 24 * 7),
        ]);
    }
}
