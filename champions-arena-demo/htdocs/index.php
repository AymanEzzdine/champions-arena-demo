<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Champions Arena</title>
    <link rel="stylesheet" href="css/style.css">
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
        <?php if ($_SESSION["role"] === "admin"): ?>
            <a href="reports.php">Reports</a>
            <a href="prices.php">Prices</a>
        <?php endif; ?>
        <a href="products.php">Product</a>
    </nav>
</header>
<section class="hero">
    <h2>Champions Arena · Management System</h2>
    <p>Explore a gaming-center business management platform.</p>
    <a href="customers.php"><button>Browse Customers</button></a>
</section>
<section class="dashboard-panel">
    <div class="section-title">
        <h2>Sample-day Control Center</h2>
        <p>Sales, gifts and stock warnings for the fictional dataset.</p>
    </div>
    <div id="dashboardSummary" class="summary-grid">
        <p class="muted">Loading summary...</p>
    </div>
    <div class="recent-panel">
        <h3>Low Stock / Out of Stock Items</h3>
        <div id="stockWarningsList"></div>
    </div>
</section>
<footer><p>© 2026 Champions Arena - All Rights Reserved</p></footer>
<script src="js/dashboard.js?v=20261217-1"></script>
</body>
</html>
