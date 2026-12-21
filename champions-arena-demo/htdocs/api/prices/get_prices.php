<?php
header('Content-Type: application/json; charset=utf-8');
include('../../api_auth_check.php');
include('../db.php');

try {
    $requiredTable = 'ca_demo_price_settings';
    $tableCheck = $conn->query("SHOW TABLES LIKE 'ca_demo_price_settings'");
    if (!$tableCheck || $tableCheck->num_rows === 0) {
        throw new RuntimeException('The ca_demo_price_settings table is missing. Run scripts/repair_price_settings.sql in phpMyAdmin.');
    }

    $columns = [];
    $columnResult = $conn->query('SHOW COLUMNS FROM ca_demo_price_settings');
    if (!$columnResult) {
        throw new RuntimeException('Unable to inspect ca_demo_price_settings: ' . $conn->error);
    }
    while ($column = $columnResult->fetch_assoc()) {
        $columns[$column['Field']] = true;
    }

    foreach (['id', 'item_key', 'item_label', 'category', 'price'] as $required) {
        if (!isset($columns[$required])) {
            throw new RuntimeException("The ca_demo_price_settings.$required column is missing. Run scripts/repair_price_settings.sql in phpMyAdmin.");
        }
    }

    $basePrice = isset($columns['base_price']) ? 'base_price' : '0 AS base_price';
    $stock = isset($columns['stock_quantity']) ? 'stock_quantity' : '0 AS stock_quantity';
    $lowStock = isset($columns['low_stock_alert']) ? 'low_stock_alert' : '5 AS low_stock_alert';

    $sql = "SELECT id, item_key, item_label, category, category AS item_type, item_label AS item_name, price, $basePrice, $stock, $lowStock FROM ca_demo_price_settings ORDER BY category, item_label";
    $result = $conn->query($sql);
    if (!$result) {
        throw new RuntimeException('Unable to load prices: ' . $conn->error);
    }

    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }

    echo json_encode(['status' => 'success', 'data' => $data], JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
    champions_log('prices', 'Failed to load prices.', [
        'error' => $e->getMessage(),
        'database_user' => champions_config('database.username'),
        'database_host' => champions_config('database.host'),
    ]);
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Unable to load demo data.',
    ], JSON_UNESCAPED_SLASHES);
}
