<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\JwtService;
use Illuminate\Http\Request;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'department' => ['nullable', 'string', 'max:120'],
            'position' => ['nullable', 'string', 'max:120'],
        ]);

        $user = User::create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'password' => Hash::make($validated['password']),
            'department' => $this->nullableString($validated['department'] ?? null),
            'position' => $this->nullableString($validated['position'] ?? null),
            'role' => 'reporter',
        ]);

        return response()->json([
            'token' => $this->tokenFor($user),
            'user' => $user->fresh(),
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if ($this->useSlimrichAuth()) {
            $localUser = User::where('email', strtolower(trim($validated['email'])))->first();
            if ($localUser && Hash::check($validated['password'], (string) $localUser->password)) {
                return $this->loginKnownLocalUser($localUser);
            }

            return $this->loginViaSlimrich($validated['email'], $validated['password']);
        }

        return $this->loginLocal($validated['email'], $validated['password']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function refresh(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'token' => $this->tokenFor($user),
            'user' => $user,
        ]);
    }

    public function logout(Request $request)
    {
        return response()->json(['message' => 'Logout berhasil']);
    }

    private function loginLocal(string $email, string $password)
    {
        $user = User::where('email', $email)->first();
        if (!$user || !Hash::check($password, $user->password)) {
            return response()->json(['message' => 'Email atau password salah'], 422);
        }

        $user = $this->clearLoginPhoto($user);

        return response()->json([
            'token' => $this->tokenFor($user),
            'user' => $user,
        ]);
    }

    private function loginViaSlimrich(string $email, string $password)
    {
        $baseUrl = rtrim((string) config('services.slimrich.base_url'), '/');

        try {
            $loginResponse = $this->slimrichClient()->post("{$baseUrl}/api/auth/login", [
                'email' => $email,
                'password' => $password,
            ]);
        } catch (ConnectionException) {
            return response()->json(['message' => 'Server autentikasi tidak dapat dihubungi'], 502);
        }

        if (!$this->isSuccessfulSlimrichResponse($loginResponse)) {
            if ($fallback = $this->fallbackToLocalUserOnRemoteFailure($loginResponse, $email, $password)) {
                return $fallback;
            }

            return response()->json([
                'message' => $this->safeRemoteAuthMessage($loginResponse, 'Email atau password salah'),
            ], $this->safeClientStatus($loginResponse));
        }

        $loginPayload = $loginResponse->json();
        $remoteToken = $this->extractToken($loginPayload);
        if (!$remoteToken) {
            return response()->json(['message' => 'Token dari server autentikasi tidak valid'], 502);
        }

        try {
            $meResponse = $this->slimrichClient()
                ->withToken($remoteToken)
                ->get("{$baseUrl}/api/auth/me");
        } catch (ConnectionException) {
            return response()->json(['message' => 'Gagal mengambil profil akun dari server autentikasi'], 502);
        }

        if (!$this->isSuccessfulSlimrichResponse($meResponse)) {
            if ($fallback = $this->fallbackToLocalUserOnRemoteFailure($meResponse, $email, $password)) {
                return $fallback;
            }

            return response()->json([
                'message' => $this->safeRemoteAuthMessage($meResponse, 'Gagal mengambil profil akun'),
            ], $this->safeClientStatus($meResponse));
        }

        $remoteUser = $this->extractUser($meResponse->json(), $loginPayload);
        if (!$remoteUser) {
            return response()->json(['message' => 'Data user dari server autentikasi tidak valid'], 502);
        }

        $user = $this->syncLocalUser($remoteUser, $email);
        $user = $this->clearLoginPhoto($user);

        return response()->json([
            'token' => $this->tokenFor($user),
            'user' => $user,
        ]);
    }

    private function syncLocalUser(array $remoteUser, string $fallbackEmail): User
    {
        $email = strtolower(trim((string) ($remoteUser['email'] ?? '')));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $email = strtolower(trim($fallbackEmail));
        }

        $name = trim((string) ($remoteUser['name'] ?? ''));
        if ($name === '') {
            $name = Str::title(Str::before($email, '@'));
        }

        $department = $this->nullableString(
            Arr::get($remoteUser, 'organization_name')
            ?? Arr::get($remoteUser, 'department')
            ?? Arr::get($remoteUser, 'division')
        );
        $position = $this->nullableString(
            Arr::get($remoteUser, 'status_kerja')
            ?? Arr::get($remoteUser, 'position')
            ?? Arr::get($remoteUser, 'job_title')
        );
        $photo = $this->nullableString(Arr::get($remoteUser, 'photo'));

        $user = User::firstOrNew(['email' => $email]);
        if (!$user->exists) {
            $user->password = Hash::make(Str::random(48));
            $user->role = 'reporter';
        }

        $resolvedRole = $this->resolveRole($remoteUser);
        if ($resolvedRole === 'admin') {
            $user->role = 'admin';
        } elseif (!$user->role) {
            $user->role = 'reporter';
        }

        $user->name = $name;
        $user->department = $department;
        $user->position = $position;
        $user->photo = $photo;
        $user->save();

        return $user->fresh();
    }

    private function resolveRole(array $remoteUser): string
    {
        $roles = Arr::get($remoteUser, 'roles', []);
        if (is_string($roles)) {
            $roles = [$roles];
        }

        if (is_array($roles)) {
            foreach ($roles as $role) {
                $text = strtolower(trim((string) $role));
                if ($text === 'admin' || str_contains($text, 'administrator')) {
                    return 'admin';
                }
            }
        }

        $singleRole = strtolower(trim((string) Arr::get($remoteUser, 'role', '')));
        if ($singleRole === 'admin' || str_contains($singleRole, 'administrator')) {
            return 'admin';
        }

        return 'reporter';
    }

    private function nullableString(mixed $value): ?string
    {
        if (!is_scalar($value)) {
            return null;
        }

        $text = trim((string) $value);
        return $text === '' ? null : $text;
    }

    private function useSlimrichAuth(): bool
    {
        if (!config('services.slimrich.enabled', false)) {
            return false;
        }

        return trim((string) config('services.slimrich.base_url', '')) !== ''
            && trim((string) config('services.slimrich.app_key', '')) !== ''
            && trim((string) config('services.slimrich.app_secret', '')) !== '';
    }

    private function slimrichClient(): PendingRequest
    {
        $timeout = (int) config('services.slimrich.timeout', 12);
        if ($timeout < 3) {
            $timeout = 3;
        }

        return Http::acceptJson()
            ->asJson()
            ->withHeaders([
                'X-App-Key' => (string) config('services.slimrich.app_key', ''),
                'X-App-Secret' => (string) config('services.slimrich.app_secret', ''),
            ])
            ->timeout($timeout);
    }

    private function isSuccessfulSlimrichResponse(Response $response): bool
    {
        if (!$response->successful()) {
            return false;
        }

        $json = $response->json();
        if (is_array($json) && array_key_exists('success', $json)) {
            return (bool) $json['success'];
        }

        return true;
    }

    private function safeStatus(Response $response): int
    {
        $status = $response->status();
        return $status >= 400 ? $status : 422;
    }

    private function safeClientStatus(Response $response): int
    {
        $status = $this->safeStatus($response);

        if ($status >= 500) {
            return 502;
        }

        return $status;
    }

    private function extractToken(mixed $payload): ?string
    {
        $token = data_get($payload, 'token')
            ?? data_get($payload, 'access_token')
            ?? data_get($payload, 'data.token')
            ?? data_get($payload, 'data.access_token');

        if (!is_string($token)) {
            return null;
        }

        $token = trim($token);
        return $token === '' ? null : $token;
    }

    private function extractUser(mixed $mePayload, mixed $loginPayload): ?array
    {
        $candidates = [
            data_get($mePayload, 'user'),
            data_get($mePayload, 'data.user'),
            is_array($mePayload) ? $mePayload : null,
            data_get($loginPayload, 'user'),
            data_get($loginPayload, 'data.user'),
        ];

        foreach ($candidates as $candidate) {
            if (!is_array($candidate)) {
                continue;
            }

            if (isset($candidate['email']) || isset($candidate['name']) || isset($candidate['id'])) {
                return $candidate;
            }
        }

        return null;
    }

    private function errorMessage(mixed $payload, string $fallback): string
    {
        $message = data_get($payload, 'message')
            ?? data_get($payload, 'error')
            ?? data_get($payload, 'errors.email.0')
            ?? data_get($payload, 'errors.0');

        if (!is_string($message) || trim($message) === '') {
            return $fallback;
        }

        return trim($message);
    }

    private function safeRemoteAuthMessage(Response $response, string $fallback): string
    {
        $message = $this->errorMessage($response->json(), $fallback);

        if ($response->serverError() || $this->looksLikeInternalFrameworkError($message)) {
            return 'Server autentikasi sedang bermasalah. Silakan coba lagi beberapa saat lagi.';
        }

        return $message;
    }

    private function looksLikeInternalFrameworkError(?string $message): bool
    {
        if (!is_string($message)) {
            return false;
        }

        $normalized = strtolower(trim($message));

        return str_contains($normalized, 'call to undefined method')
            || str_contains($normalized, 'symfony\\component\\')
            || str_contains($normalized, 'laravel\\')
            || str_contains($normalized, 'stack trace')
            || str_contains($normalized, 'app\\models\\user::tokens');
    }

    private function fallbackToLocalUserOnRemoteFailure(Response $response, string $email, string $password)
    {
        if (!$response->serverError() && !$this->looksLikeInternalFrameworkError($this->errorMessage($response->json(), ''))) {
            return null;
        }

        $user = User::where('email', $email)->first();
        if (!$user || !Hash::check($password, (string) $user->password)) {
            return null;
        }

        $user = $this->clearLoginPhoto($user);

        return response()->json([
            'token' => $this->tokenFor($user),
            'user' => $user,
        ]);
    }

    private function tokenFor(User $user): string
    {
        $now = now()->timestamp;

        return JwtService::make([
            'sub' => $user->id,
            'email' => $user->email,
            'role' => $user->role,
            'iat' => $now,
            'exp' => $now + (60 * 60 * 24 * 7),
        ]);
    }

    private function clearLoginPhoto(User $user): User
    {
        $user->photo = null;
        $user->save();

        return $user->fresh();
    }

    private function loginKnownLocalUser(User $user)
    {
        $user = $this->clearLoginPhoto($user);

        return response()->json([
            'token' => $this->tokenFor($user),
            'user' => $user,
        ]);
    }
}
