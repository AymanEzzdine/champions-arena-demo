<?php
header('Content-Type: application/json');
include('../../deleted_reports_only.php');
include('../db.php');


$type = $_GET['type'] ?? 'years';
$year = isset($_GET['year']) ? (int)$_GET['year'] : 0;
$month = isset($_GET['month']) ? (int)$_GET['month'] : 0;
$day = $_GET['day'] ?? '';
$response = ['status' => 'success', 'data' => []];

try {
    if (!$conn->query("SELECT id FROM ca_demo_deleted_report_items LIMIT 0")) throw new RuntimeException("Run migration_phase1_repair.sql to initialize Deleted Reports.");
    if ($type === 'years') {
        $result = $conn->query("SELECT DISTINCT YEAR(deleted_at) AS year FROM ca_demo_deleted_report_items ORDER BY year DESC");
        while ($row = $result->fetch_assoc()) $response['data'][] = $row['year'];
    } elseif ($type === 'months' && $year > 0) {
        $stmt = $conn->prepare("SELECT DISTINCT MONTH(deleted_at) AS month FROM ca_demo_deleted_report_items WHERE YEAR(deleted_at)=? ORDER BY month DESC");
        $stmt->bind_param('i', $year);
        $stmt->execute();
        $result = $stmt->get_result();
        while ($row = $result->fetch_assoc()) $response['data'][] = $row['month'];
    } elseif ($type === 'days' && $year > 0 && $month > 0) {
        $stmt = $conn->prepare("SELECT DISTINCT DATE(deleted_at) AS day FROM ca_demo_deleted_report_items WHERE YEAR(deleted_at)=? AND MONTH(deleted_at)=? ORDER BY day DESC");
        $stmt->bind_param('ii', $year, $month);
        $stmt->execute();
        $result = $stmt->get_result();
        while ($row = $result->fetch_assoc()) $response['data'][] = $row['day'];
    } elseif ($type === 'transactions' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $day)) {
        $stmt = $conn->prepare("SELECT * FROM ca_demo_deleted_report_items WHERE DATE(deleted_at)=? ORDER BY deleted_at DESC, added_at DESC");
        $stmt->bind_param('s', $day);
        $stmt->execute();
        $result = $stmt->get_result();
        while ($row = $result->fetch_assoc()) $response['data'][] = $row;
    } else {
        $response = ['status' => 'error', 'message' => 'Invalid request.'];
    }
} catch (Throwable $e) {
    $response = ['status' => 'error', 'message' => 'Unable to load demo archive.'];
}

echo json_encode($response);
?>
