<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Intangibles - Champions Arena</title>
    <link rel="stylesheet" href="css/intangibles.css">
    <script src="js/security.js?v=demo1"></script>
<link rel="stylesheet" href="css/portfolio_demo.css?v=demo1">
</head>
<body>
<div class="portfolio-demo-banner" role="note"><strong>Portfolio demo · Ayman Ezzdine</strong><span>Fictional sample data · Read-only mode · No real customer information</span><a href="index.php">Dashboard</a></div>
    <header class="navbar simple-nav">
        <h1>🎮 Champions Arena</h1>
        <nav>
            <a href="products.php">Back to Products</a>
        </nav>
    </header>

    <div class="container">
        <h1>🎮 PlayStation Arenas</h1>

        <?php if ($_SESSION["role"] === "admin"): ?>
            <div class="add-product-box">
                <h3>Add Intangible Product</h3>
                <input type="text" id="newIntangibleName" placeholder="Product name">
                <input type="text" id="newIntangibleTime1" placeholder="Time option 1, e.g. Half Hour or 30 Minutes">
                <input type="number" id="newIntangiblePrice1" placeholder="Price for time option 1" min="0">
                <input type="text" id="newIntangibleTime2" placeholder="Time option 2, e.g. One Hour or 60 Minutes">
                <input type="number" id="newIntangiblePrice2" placeholder="Price for time option 2" min="0">
                <button type="button" onclick="addIntangibleProduct()">Add Product</button>
                <p class="add-product-note">Each time option will have its own button and price. Gift pages will show the same options with 0 LBP.</p>
            </div>
        <?php endif; ?>

        <div id="arenaList"></div>

        <div class="total-panel">
            <h2>Total: <span id="total">0</span> LBP</h2>
            <button onclick="resetTotal()">Reset</button>
        </div>
    </div>

    <script>
        const USER_ROLE = "<?php echo $_SESSION['role']; ?>";
    </script>
    <script src="js/intangibles.js?v=20261217-1"></script>
</body>
</html>
