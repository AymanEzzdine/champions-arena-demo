<?php
header("Content-Type: application/json");
include("../../api_auth_check.php");
include("../db.php");

function scalar_value($conn, $sql) {
    $res = $conn->query($sql);
    if (!$res) return 0;
    $row = $res->fetch_assoc();
    return array_values($row)[0] ?? 0;
}

try {
    $today = DEMO_DATE;
    $tangibleToday = (float) scalar_value($conn, "SELECT COALESCE(SUM(total_price),0) FROM ca_demo_tangible_sales WHERE DATE(created_at) = '2026-12-17' AND is_gift = 0");
    $intangibleToday = (float) scalar_value($conn, "SELECT COALESCE(SUM(price),0) FROM ca_demo_intangible_usage WHERE DATE(created_at) = '2026-12-17' AND is_gift = 0");
    $todaySales = $tangibleToday + $intangibleToday;
    $todayGifts = (int) scalar_value($conn, "SELECT COUNT(*) FROM ca_demo_tangible_sales WHERE DATE(created_at) = '2026-12-17' AND is_gift = 1") + (int) scalar_value($conn, "SELECT COUNT(*) FROM ca_demo_intangible_usage WHERE DATE(created_at) = '2026-12-17' AND is_gift = 1");
    $lowStock = (int) scalar_value($conn, "SELECT COUNT(*) FROM ca_demo_price_settings WHERE category='tangible' AND item_key <> 'drink_extra' AND low_stock_alert > 0 AND stock_quantity <= low_stock_alert");
    $outStock = (int) scalar_value($conn, "SELECT COUNT(*) FROM ca_demo_price_settings WHERE category='tangible' AND item_key <> 'drink_extra' AND stock_quantity <= 0");

    $stockWarnings = [];
    $res = $conn->query("
        SELECT 
            item_label,
            stock_quantity,
            low_stock_alert,
            CASE 
                WHEN stock_quantity <= 0 THEN 'Out of Stock'
                ELSE 'Low Stock'
            END AS stock_status
        FROM ca_demo_price_settings
        WHERE category = 'tangible'
          AND item_key <> 'drink_extra'
          AND (stock_quantity <= 0 OR (low_stock_alert > 0 AND stock_quantity <= low_stock_alert))
        ORDER BY 
            CASE WHEN stock_quantity <= 0 THEN 0 ELSE 1 END,
            stock_quantity ASC,
            item_label ASC
        LIMIT 12
    ");
    if ($res) while ($row = $res->fetch_assoc()) $stockWarnings[] = $row;

    echo json_encode([
        'status' => 'success',
        'data' => [
            'today' => $today,
            'today_sales' => $todaySales,
            'today_gifts' => $todayGifts,
            'low_stock_count' => $lowStock,
            'out_stock_count' => $outStock,
            'stock_warnings' => $stockWarnings
        ]
    ]);
} catch (Throwable $e) {
    echo json_encode(['status' => 'error', 'message' => 'Unable to load demo dashboard.']);
}
?>
