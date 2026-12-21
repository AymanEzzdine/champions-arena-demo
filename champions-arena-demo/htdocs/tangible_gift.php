<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Tangible Gift - Champions Arena</title>
    <link rel="stylesheet" href="css/tangible.css">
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

    <div class="tangible-container">
        <h1>🎁 Tangible Gift</h1>
        <p class="gift-page-note">Select a drink gift. It will be saved with 0 LBP and included in reports.</p>
        <div id="drinkList"></div>
    </div>

    <script>
        const USER_ROLE = "<?php echo $_SESSION['role']; ?>";
        const IS_GIFT_PAGE = true;
    </script>
    <script src="js/tangible.js?v=20261217-1"></script>
</body>
</html>
