<?php
header("Content-Type: application/json");
include("../../api_auth_check.php");
include("../db.php");

$search = trim($_GET["search"] ?? "");

if ($search !== "") {
    $like = "%" . $search . "%";

    $stmt = $conn->prepare("
        SELECT *
        FROM ca_demo_customers
        WHERE full_name LIKE ? OR phone_number LIKE ?
        ORDER BY created_at DESC
    ");

    $stmt->bind_param("ss", $like, $like);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $result = $conn->query("
        SELECT *
        FROM ca_demo_customers
        ORDER BY created_at DESC
    ");
}

$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode([
    "status" => "success",
    "data" => $data
]);
