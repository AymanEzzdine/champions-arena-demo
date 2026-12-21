<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Products - Champions Arena</title>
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
<div class="products-page">
    <h1>Choose Product Type</h1>
    <div class="product-cards">
        <a href="tangible.php" class="product-card">🥤<span>Tangible</span></a>
        <a href="intangibles.php" class="product-card">🎮<span>Intangibles</span></a>
        <a href="stock_management.php" class="product-card">📦<span>Stock Management</span></a>
        <a href="gift.php" class="product-card gift-card">🎁<span>Gift</span></a>
    </div>
</div>
</body>
</html>
