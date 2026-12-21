<?php
header('Content-Type: application/json; charset=utf-8');
require '../../api_admin_only.php';
session_write_close();
require '../db.php';
require 'report_helpers.php';
report_respond($conn, function () use ($conn) { return report_page($conn, 'intangibles', $_GET); });
