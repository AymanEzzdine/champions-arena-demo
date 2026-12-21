<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Intangibles Gift - Champions Arena</title>
    <link rel="stylesheet" href="css/intangibles.css">
    <script src="js/security.js?v=demo1"></script>
<link rel="stylesheet" href="css/portfolio_demo.css?v=demo1">
</head>
<body>
<div class="portfolio-demo-banner" role="note"><strong>Portfolio demo · Ayman Ezzdine</strong><span>Fictional sample data · Read-only mode · No real customer information</span><a href="index.php">Dashboard</a></div>
    <header class="navbar simple-nav">
        <h1>🎮 Champions Arena</h1>
        <nav>
            <a href="gift.php">Back to Gift</a>
        </nav>
    </header>

    <div class="container">
        <h1>🎁 Intangibles Gift</h1>
        <p class="gift-page-note">Select an intangible gift. It will be saved with 0 LBP and included in reports.</p>
        <div id="arenaList"></div>
        <div class="total-panel">
            <h2>Total: <span id="total">0</span> LBP</h2>
            <button onclick="resetTotal()">Reset</button>
        </div>
    </div>

    <script>
        const USER_ROLE = "<?php echo $_SESSION['role']; ?>";
        const IS_GIFT_PAGE = true;
    </script>
    <script src="js/intangibles.js?v=20261217-1"></script>
</body>
</html>
