<?php
header('Content-Type: application/json; charset=utf-8');
include('../../api_auth_check.php');
include('../db.php');

function waiting_json_error(string $message, int $status = 500): void
{
    http_response_code($status);
    echo json_encode([
        'status' => 'error',
        'message' => $message,
    ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

/*
 * Read the imported waiting-list data directly.
 * The previous version first loaded every customer and then built a dynamic
 * IN (...) query.  This single LEFT JOIN is simpler and more reliable after
 * moving/restoring the database to another machine.
 */
$sql = "SELECT
            wc.id AS customer_id,
            wc.customer_name,
            wc.created_at AS customer_created_at,
            wi.id AS item_id,
            wi.waiting_customer_id,
            wi.item_type,
            wi.product_name,
            wi.flavor,
            wi.duration_minutes,
            wi.quantity,
            wi.unit_price,
            wi.total_price,
            wi.is_extra,
            wi.extra_flavor,
            wi.note,
            wi.status,
            wi.paid_at,
            wi.created_at AS item_created_at
        FROM ca_demo_waiting_customers wc
        LEFT JOIN ca_demo_waiting_items wi
          ON wi.waiting_customer_id = wc.id
         AND wi.status = 'pending'
        ORDER BY wc.created_at DESC, wc.id DESC, wi.created_at DESC, wi.id DESC";

$result = $conn->query($sql);
if ($result === false) {
    champions_log('waiting', 'Failed to query demo waiting list.');
    waiting_json_error('Unable to load demo data.');
}

$ca_demo_customers = [];
while ($row = $result->fetch_assoc()) {
    $customerId = (int)$row['customer_id'];

    if (!isset($ca_demo_customers[$customerId])) {
        $ca_demo_customers[$customerId] = [
            'id' => $customerId,
            'customer_name' => $row['customer_name'],
            'created_at' => $row['customer_created_at'],
            'items' => [],
        ];
    }

    if ($row['item_id'] !== null) {
        $ca_demo_customers[$customerId]['items'][] = [
            'id' => (int)$row['item_id'],
            'waiting_customer_id' => (int)$row['waiting_customer_id'],
            'item_type' => $row['item_type'],
            'product_name' => $row['product_name'],
            'flavor' => $row['flavor'],
            'duration_minutes' => $row['duration_minutes'] === null ? null : (int)$row['duration_minutes'],
            'quantity' => (int)$row['quantity'],
            'unit_price' => $row['unit_price'],
            'total_price' => $row['total_price'],
            'is_extra' => (int)$row['is_extra'],
            'extra_flavor' => $row['extra_flavor'],
            'note' => $row['note'],
            'status' => $row['status'],
            'paid_at' => $row['paid_at'],
            'created_at' => $row['item_created_at'],
        ];
    }
}
$result->free();

// A Waiting List should show names that still have pending items.  Keep a
// newly-added empty name visible as well so the user can immediately add its
// first item.
$data = array_values($ca_demo_customers);

$json = json_encode([
    'status' => 'success',
    'data' => $data,
], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);

if ($json === false) {
    waiting_json_error('Waiting List data could not be encoded for the browser.');
}

echo $json;
?>
