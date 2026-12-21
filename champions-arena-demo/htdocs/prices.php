<?php include("admin_only.php"); ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Prices - Champions Arena</title>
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
            <a href="prices.php">Prices</a>
            <a href="customers.php">Customers</a>
            <a href="tournaments.php">Tournaments</a>
            <a href="winners.php">Winners</a>
            <a href="reports.php">Reports</a>
        </nav>
    </header>

    <section class="prices-page">
        <h2>Manage Prices</h2>
        <p id="priceMessage" role="status" aria-live="polite"></p>

        <h3>Tangible Prices</h3>
        <div id="tangiblePrices"></div>

        <h3>Intangible Prices</h3>
        <div id="intangiblePrices"></div>


    </section>

    <script src="js/prices.js?v=20261217-1"></script>
</body>

</html>