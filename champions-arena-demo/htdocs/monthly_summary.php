<?php
include("admin_only.php");

$year = intval($_GET["year"] ?? 0);
$month = intval($_GET["month"] ?? 0);
if ($year < 2000 || $year > 9999 || $month < 1 || $month > 12) {
    header("Location: reports.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Monthly Financial Summary - Champions Arena</title>
    <link rel="stylesheet" href="css/reports.css?v=20260715-2">
    <script src="js/security.js?v=demo1"></script>
<link rel="stylesheet" href="css/portfolio_demo.css?v=demo1">
</head>
<body>
<div class="portfolio-demo-banner" role="note"><strong>Portfolio demo · Ayman Ezzdine</strong><span>Fictional sample data · Read-only mode · No real customer information</span><a href="index.php">Dashboard</a></div>
<header class="navbar">
    <h1>🎮 Champions Arena</h1>
    <nav>
        <a href="index.php">Home</a>
        <a href="waiting_list.php">Waiting List</a>
        <a href="winners.php">Winners</a>
        <a href="tournaments.php">Tournaments</a>
        <a href="customers.php">Customers</a>
        <a href="reports.php">Reports</a>
        <a href="prices.php">Prices</a>
        <a href="products.php">Product</a>
    </nav>
</header>
<main class="container monthly-summary-container monthly-summary-page" data-year="<?php echo $year; ?>" data-month="<?php echo $month; ?>">
    <section class="summary-hero">
        <div class="page-heading-row">
            <div class="heading-copy">
                <span class="page-eyebrow">Financial Overview</span>
                <h1 id="monthlySummaryTitle">Monthly Financial Summary</h1>
                <p class="summary-subtitle">Live totals from all report entries in the selected month. USD values use 1 USD = 90,000 LBP.</p>
            </div>
            <a class="button-link secondary-btn back-link" href="reports.php"><span aria-hidden="true">←</span> Back to Reports</a>
        </div>
    </section>

    <div id="monthlyMessage" class="backup-message" hidden></div>

    <section class="financial-summary-section" aria-labelledby="financialSummaryHeading">
        <div class="table-section-heading">
            <div>
                <span class="section-eyebrow">Monthly Totals</span>
                <h2 id="financialSummaryHeading">Financial Summary</h2>
            </div>
            <span class="table-note">LBP and USD values</span>
        </div>
        <div class="table-wrap financial-table-wrap">
            <table class="financial-summary-table">
                <colgroup>
                    <col class="financial-item-column">
                    <col class="financial-lbp-column">
                    <col class="financial-usd-column">
                </colgroup>
                <thead>
                    <tr>
                        <th>Financial Item</th>
                        <th>Amount (LBP)</th>
                        <th>Amount (USD)</th>
                    </tr>
                </thead>
                <tbody id="monthlyTotals" aria-live="polite">
                    <tr><td colspan="3" class="table-loading">Loading monthly totals...</td></tr>
                </tbody>
            </table>
        </div>
    </section>

    <section class="expense-section">
        <div class="section-heading-row">
            <div class="section-title-wrap">
                <span class="section-icon" aria-hidden="true">↘</span>
                <div>
                    <span class="section-eyebrow">Monthly Deductions</span>
                    <h2>Expense Adjustment</h2>
                    <p>Each expense is stored for this month and deducted from the original tangible base cost.</p>
                </div>
            </div>
        </div>

        <form id="expenseForm" class="expense-form-table">
            <div class="table-wrap expense-entry-wrap">
                <table class="expense-entry-table">
                    <thead>
                        <tr>
                            <th>Expense Amount (LBP)</th>
                            <th>Note / Description</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td data-label="Expense Amount (LBP)">
                                <input id="expenseAmount" type="number" min="1" step="1" required placeholder="Example: 500000">
                            </td>
                            <td data-label="Note / Description">
                                <input id="expenseNote" type="text" maxlength="500" required placeholder="What was this expense for?">
                            </td>
                            <td data-label="Action" class="expense-action-cell">
                                <button type="submit" class="add-expense-btn"><span aria-hidden="true">＋</span> Add Expense</button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </form>

        <div class="expense-table-heading"><h3>Expense History</h3><span>Month-specific records</span></div>
        <div class="table-wrap expense-table-wrap">
            <table class="expense-table">
                <thead><tr><th>Date Added</th><th>Expense Amount</th><th>USD Equivalent</th><th>Note / Description</th><th>Action</th></tr></thead>
                <tbody id="expenseRows"><tr><td colspan="5">Loading...</td></tr></tbody>
            </table>
        </div>
    </section>
</main>
<script src="js/monthly_summary.js?v=20261217-1"></script>
</body>
</html>
