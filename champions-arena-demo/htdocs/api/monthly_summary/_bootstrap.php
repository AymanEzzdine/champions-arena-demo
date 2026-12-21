<?php
/**
 * Ensures the monthly summary storage exists and provides safe statement preparation.
 */
function ensure_monthly_expenses_table(mysqli $conn): void
{
    if (!$conn->query("SELECT id, expense_year, expense_month, amount_lbp, note, created_at FROM ca_demo_monthly_expenses LIMIT 0")) {
        throw new RuntimeException("Run migration_phase1_repair.sql to initialize Monthly Expenses.");
    }
}

function prepare_or_throw(mysqli $conn, string $sql): mysqli_stmt
{
    $stmt = $conn->prepare($sql);
    if ($stmt === false) {
        throw new RuntimeException("Database query preparation failed: " . $conn->error);
    }
    return $stmt;
}
