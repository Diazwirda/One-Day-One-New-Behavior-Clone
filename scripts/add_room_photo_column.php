<?php

$baseDir = dirname(__DIR__);
$roomsDir = $baseDir . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'rooms';

if (!is_dir($roomsDir)) {
    fwrite(STDERR, "Directory not found: {$roomsDir}\n");
    exit(1);
}

$files = glob($roomsDir . DIRECTORY_SEPARATOR . '*.sqlite') ?: [];
if (count($files) === 0) {
    fwrite(STDOUT, "No room databases found in {$roomsDir}\n");
    exit(0);
}

$updated = 0;
$skipped = 0;
$failed = 0;

foreach ($files as $path) {
    try {
        $db = new PDO('sqlite:' . $path);
        $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $stmt = $db->query("PRAGMA table_info('room_meta')");
        $rows = $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];
        $hasPhoto = false;
        foreach ($rows as $row) {
            if (($row['name'] ?? null) === 'photo') {
                $hasPhoto = true;
                break;
            }
        }
        if ($hasPhoto) {
            $skipped++;
            continue;
        }
        $db->exec("ALTER TABLE room_meta ADD COLUMN photo TEXT NULL");
        $updated++;
    } catch (Throwable $e) {
        $failed++;
        fwrite(STDERR, "Failed: {$path} - {$e->getMessage()}\n");
    }
}

fwrite(STDOUT, "Done. Updated: {$updated}, skipped: {$skipped}, failed: {$failed}\n");
