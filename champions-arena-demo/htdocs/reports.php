<?php include("admin_only.php"); require_once __DIR__ . "/config/bootstrap.php"; $today = DEMO_DATE; ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Reports - Champions Arena</title>
    <link rel="stylesheet" href="css/reports.css?v=20261217-1">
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
<div class="container">
    <h1>📊 Reports Dashboard</h1>
    <div class="report-toolbar">
        <div class="buttons">
            <button onclick="loadTangibles()">Tangibles</button>
            <button onclick="loadIntangibles()">Intangibles</button>
            <button onclick="loadGlobal()">Global</button>
            <button onclick="location.href='deleted_reports.php'">Deleted Reports</button>
        </div>
        <div class="filters" id="reportFilters">
            <input type="date" id="filterFrom" value="<?php echo e($today); ?>" title="From date">
            <input type="date" id="filterTo" value="<?php echo e($today); ?>" title="To date">
            <input type="search" id="filterSearch" placeholder="Search item, flavor, arena...">
            <button onclick="reloadCurrentReport()">Apply</button>
            <button class="secondary-btn" onclick="clearReportFilters()">Sample day</button>
        </div>
    </div>
    <p id="reportHint" role="status">Sample-day transactions · 50 records per page. Select dates to view earlier reports.</p>
    <div id="reportSummary" class="summary-grid"></div>
    <div id="output"></div>
</div>
<script src="js/reports.js?v=20261217-1"></script>
</body>
</html>
