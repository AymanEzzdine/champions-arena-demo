<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Winners - Champions Arena</title>
    <link rel="stylesheet" href="css/winners.css">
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
<section class="winners">
    <h2>Match Winners</h2>
    <div class="winner-form">
        <input type="text" id="playerName" placeholder="Name">
        <input type="text" id="playerRank" placeholder="Rank">
        <input type="number" id="matchesWon" placeholder="Matches Won" min="0">
        <input type="number" id="goalsScored" placeholder="Goals Scored" min="0">
        <input type="date" id="matchDate">
        <button onclick="addWinner()">Save Winner</button>
    </div>
    <div id="winnersList"></div>
</section>
<script src="js/winners.js?v=20261217-1"></script>
</body>
</html>
