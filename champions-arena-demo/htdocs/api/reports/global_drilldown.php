<?php
header('Content-Type: application/json; charset=utf-8');
require '../../api_admin_only.php';
session_write_close();
require '../db.php';
require 'report_helpers.php';

report_respond($conn, function () use ($conn) {
    $type = $_GET['type'] ?? 'years';
    if ($type === 'transactions') {
        $day = report_date($_GET['day'] ?? '');
        $filters = ['from'=>$day, 'to'=>$day, 'search'=>$_GET['search'] ?? ''];
        return [
            'tangibles'=>report_page($conn, 'tangibles', $filters + ['page'=>$_GET['tangible_page'] ?? 1]),
            'intangibles'=>report_page($conn, 'intangibles', $filters + ['page'=>$_GET['intangible_page'] ?? 1])
        ];
    }

    $where = ''; $types = ''; $params = [];
    if ($type === 'years') {
        $expression = 'YEAR(created_at)';
    } elseif ($type === 'months' || $type === 'days') {
        $year = filter_var($_GET['year'] ?? 0, FILTER_VALIDATE_INT, ['options'=>['min_range'=>1900,'max_range'=>9998]]);
        if (!$year) throw new InvalidArgumentException('Invalid year.');
        if ($type === 'months') {
            $start = sprintf('%04d-01-01', $year);
            $end = sprintf('%04d-01-01', $year + 1);
            $expression = 'MONTH(created_at)';
        } else {
            $month = filter_var($_GET['month'] ?? 0, FILTER_VALIDATE_INT, ['options'=>['min_range'=>1,'max_range'=>12]]);
            if (!$month) throw new InvalidArgumentException('Invalid month.');
            $start = sprintf('%04d-%02d-01', $year, $month);
            $end = (new DateTimeImmutable($start))->modify('+1 month')->format('Y-m-d');
            $expression = 'DATE(created_at)';
        }
        $where = ' WHERE created_at >= ? AND created_at < ?';
        $types = 'ssss';
        $params = [$start, $end, $start, $end];
    } else throw new InvalidArgumentException('Invalid request parameters.');
    // UNION deduplicates at SQL level instead of sending whole transaction histories.
    $result = report_result($conn, "SELECT DISTINCT $expression AS period FROM ca_demo_tangible_sales$where
        UNION SELECT DISTINCT $expression AS period FROM ca_demo_intangible_usage$where ORDER BY period DESC", $types, $params);
    return array_column($result->fetch_all(MYSQLI_ASSOC), 'period');
});
