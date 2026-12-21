<?php
date_default_timezone_set('Asia/Beirut');
const DEMO_DATE = '2026-12-17';
function champions_config($key = null, $default = null) {
    if ($key === 'app.timezone') return 'Asia/Beirut';
    return $default;
}
function champions_log($channel, $message, $context = []) {
    // Do not print error details or database credentials to public viewers.
    error_log('[Champions Arena demo] ' . $channel . ': ' . $message);
}
