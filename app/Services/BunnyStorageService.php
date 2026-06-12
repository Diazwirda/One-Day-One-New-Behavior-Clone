<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class BunnyStorageService
{
    public function isEnabled(): bool
    {
        return $this->apiUrl() !== '' && $this->pullUrl() !== '' && $this->apiKey() !== '';
    }

    public function upload(UploadedFile $file, string $directory): string
    {
        if (!$this->isEnabled()) {
            throw new RuntimeException('BunnyCDN belum dikonfigurasi.');
        }

        $extension = strtolower((string) ($file->extension() ?: $file->guessExtension() ?: 'bin'));
        $remotePath = trim($directory, '/').'/'.Str::uuid()->toString().'.'.$extension;
        $uploadUrl = $this->buildApiObjectUrl($remotePath);
        $mimeType = $file->getMimeType() ?: 'application/octet-stream';

        $response = Http::withHeaders([
            'AccessKey' => $this->apiKey(),
            'Content-Type' => $mimeType,
        ])
            ->withBody((string) file_get_contents($file->getRealPath()), $mimeType)
            ->timeout(30)
            ->put($uploadUrl);

        if (!$response->successful()) {
            throw new RuntimeException(
                'Upload ke BunnyCDN gagal. Status: '.$response->status().' Body: '.$response->body()
            );
        }

        return $this->buildPullObjectUrl($remotePath);
    }

    public function deleteByPublicUrl(string $publicUrl): void
    {
        $path = $this->extractPathFromPullUrl($publicUrl);
        if ($path === null) {
            return;
        }

        $this->delete($path);
    }

    public function delete(string $remotePath): void
    {
        if (!$this->isEnabled()) {
            return;
        }

        $url = $this->buildApiObjectUrl($remotePath);
        Http::withHeaders([
            'AccessKey' => $this->apiKey(),
        ])->timeout(20)->delete($url);
    }

    private function extractPathFromPullUrl(string $publicUrl): ?string
    {
        $publicUrl = trim($publicUrl);
        if ($publicUrl === '') {
            return null;
        }

        $pullBase = rtrim($this->pullUrl(), '/');
        if ($pullBase === '') {
            return null;
        }

        if (!str_starts_with($publicUrl, $pullBase.'/')) {
            return null;
        }

        return ltrim(substr($publicUrl, strlen($pullBase)), '/');
    }

    private function buildApiObjectUrl(string $remotePath): string
    {
        return rtrim($this->apiUrl(), '/').'/'.implode('/', array_map('rawurlencode', explode('/', ltrim($remotePath, '/'))));
    }

    private function buildPullObjectUrl(string $remotePath): string
    {
        return rtrim($this->pullUrl(), '/').'/'.implode('/', array_map('rawurlencode', explode('/', ltrim($remotePath, '/'))));
    }

    private function apiUrl(): string
    {
        return trim((string) config('services.bunny.api_url', ''));
    }

    private function pullUrl(): string
    {
        return trim((string) config('services.bunny.pull_url', ''));
    }

    private function apiKey(): string
    {
        return trim((string) config('services.bunny.api_key', ''));
    }
}

