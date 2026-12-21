<?php
require_once __DIR__ . '/../config/bootstrap.php';
ini_set('display_errors', '0');
mysqli_report(MYSQLI_REPORT_OFF);

function demo_connection_error() {
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    exit(json_encode(['status'=>'error','message'=>'Demo database is not configured or is temporarily unavailable.']));
}
$settingsPath = __DIR__ . '/../config/settings.php';
if (!is_file($settingsPath)) demo_connection_error();
try {
    $cfg = require $settingsPath;
} catch (Throwable $e) {
    champions_log('database', 'Demo settings could not be loaded.');
    demo_connection_error();
}
if (!is_array($cfg)) demo_connection_error();
if (($cfg['purpose'] ?? '') !== 'champions_arena_public_demo') demo_connection_error();
foreach (['host','database','user','password'] as $field) {
    if (!isset($cfg[$field]) || !is_string($cfg[$field]) || strpos($cfg[$field], 'REPLACE_WITH_') === 0) demo_connection_error();
}
try {
    $conn = @new mysqli($cfg['host'], $cfg['user'], $cfg['password'], $cfg['database'], (int)($cfg['port'] ?? 3306));
    if ($conn->connect_error || !$conn->set_charset('utf8mb4')) demo_connection_error();
    // Fail closed: only a dedicated, marked demo database may be read.
    if (!$conn->query('SET SESSION TRANSACTION READ ONLY')) demo_connection_error();
    $marker = $conn->query("SELECT marker FROM demo_metadata WHERE id=1");
    if (!$marker || ($marker->fetch_assoc()['marker'] ?? '') !== 'champions-arena-demo-v1') demo_connection_error();
} catch (Throwable $e) {
    champions_log('database', 'Demo connection failed.');
    demo_connection_error();
}
