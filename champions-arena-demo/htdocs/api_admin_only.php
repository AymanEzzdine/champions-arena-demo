<?php
require_once(__DIR__ . '/api/security.php');
require_admin(true);
api_response_setup();
verify_csrf_header();

