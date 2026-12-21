<?php
ini_set('display_errors', '0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.cookie_samesite', 'Lax');
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ini_set('session.cookie_secure','1');
    session_name('CHAMPIONSPUBLICDEMO');
    session_start();
}
$_SESSION['role'] = 'admin'; // virtual display role; no authenticated real admin
$_SESSION['admin_username'] = 'Demo viewer';
if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET','HEAD'], true)) {
    http_response_code(405);
    header('Allow: GET, HEAD');
    header('Content-Type: application/json; charset=utf-8');
    exit(json_encode(['status'=>'error','message'=>'The public portfolio demo is read-only.']));
}
function e($value) { return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8'); }
function csrf_token() { return ''; }
function verify_csrf_header() {} // all write routes blocked above and absent from the public release
function require_login($json = false) {}
function require_admin($json = false) {}
function require_post() { http_response_code(405); exit; }
function api_response_setup() {
    header('Content-Type: application/json; charset=utf-8');
    set_exception_handler(function (Throwable $e) {
        error_log('[Champions Arena demo] Read request failed.');
        http_response_code(500);
        echo json_encode(['status'=>'error','message'=>'Unable to load demo data.']);
    });
}
