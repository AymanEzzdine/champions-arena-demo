<?php
header("Content-Type: application/json");
include("../../api_admin_only.php");
include("../db.php");
include("_bootstrap.php");

$year = intval($_GET["year"] ?? 0);
$month = intval($_GET["month"] ?? 0);

if ($year < 2000 || $year > 9999 || $month < 1 || $month > 12) {
    echo json_encode(["status" => "error", "message" => "Invalid year or month."]);
    exit;
}

try {
    $start = sprintf("%04d-%02d-01", $year, $month);
    $end = (new DateTimeImmutable($start))->modify("+1 month")->format("Y-m-d");
    ensure_monthly_expenses_table($conn);

    $tangibleStmt = prepare_or_throw($conn, "
        SELECT
            COALESCE(SUM(total_price), 0) AS tangible_revenue,
            COALESCE(SUM(total_base_cost), 0) AS tangible_base_cost,
            COALESCE(SUM(net_profit), 0) AS tangible_net_profit
        FROM ca_demo_tangible_sales
        WHERE created_at >= ? AND created_at < ?
    ");
    $tangibleStmt->bind_param("ss", $start, $end);
    $tangibleStmt->execute();
    $tangible = $tangibleStmt->get_result()->fetch_assoc();

    $intangibleStmt = prepare_or_throw($conn, "
        SELECT COALESCE(SUM(price), 0) AS intangible_revenue
        FROM ca_demo_intangible_usage
        WHERE created_at >= ? AND created_at < ?
    ");
    $intangibleStmt->bind_param("ss", $start, $end);
    $intangibleStmt->execute();
    $intangible = $intangibleStmt->get_result()->fetch_assoc();

    $expenseStmt = prepare_or_throw($conn, "
        SELECT id, amount_lbp, note, created_at
        FROM ca_demo_monthly_expenses
        WHERE expense_year = ? AND expense_month = ?
        ORDER BY created_at DESC, id DESC
    ");
    $expenseStmt->bind_param("ii", $year, $month);
    $expenseStmt->execute();
    $expenseResult = $expenseStmt->get_result();

    $expenses = [];
    $totalExpenses = 0.0;
    while ($row = $expenseResult->fetch_assoc()) {
        $row["amount_lbp"] = (float)$row["amount_lbp"];
        $totalExpenses += $row["amount_lbp"];
        $expenses[] = $row;
    }

    $tangibleRevenue = (float)$tangible["tangible_revenue"];
    $originalBaseCost = (float)$tangible["tangible_base_cost"];
    $tangibleNetProfit = (float)$tangible["tangible_net_profit"];
    $intangibleRevenue = (float)$intangible["intangible_revenue"];

    echo json_encode([
        "status" => "success",
        "data" => [
            "year" => $year,
            "month" => $month,
            "exchange_rate" => 90000,
            "totals" => [
                "tangible_revenue" => $tangibleRevenue,
                "original_tangible_base_cost" => $originalBaseCost,
                "total_expenses" => $totalExpenses,
                "adjusted_tangible_base_cost" => $originalBaseCost - $totalExpenses,
                "tangible_net_profit" => $tangibleNetProfit,
                "intangible_revenue" => $intangibleRevenue,
                "total_revenue" => $tangibleRevenue + $intangibleRevenue
            ],
            "expenses" => $expenses
        ]
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Unable to load demo data."]);
}
