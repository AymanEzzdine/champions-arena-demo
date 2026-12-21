<?php
header("Content-Type: application/json");
include("../../api_auth_check.php");
include("../db.php");

$result = $conn->query("
    SELECT *
    FROM ca_demo_winners
    ORDER BY match_date DESC, created_at DESC
");

$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode([
    "status" => "success",
    "data" => $data
]);
