<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Tangible Products - Champions Arena</title>
    <link rel="stylesheet" href="css/tangible.css">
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

    <div class="tangible-container">
        <h1>🥤 Drinks Menu</h1>

        <?php if ($_SESSION["role"] === "admin"): ?>
            <div class="add-product-box">
                <h3>Add Tangible Product</h3>
                <input type="text" id="newTangibleName" placeholder="Product name">
                <input type="number" id="newTangibleBasePrice" placeholder="Purchase/base price for each flavor" min="0">
                <input type="number" id="newTangiblePrice" placeholder="Selling price for each flavor" min="0">
                <input type="number" id="newTangibleStock" placeholder="Initial stock quantity (example: 24)" min="0">
                <input type="number" id="newTangibleLowStock" placeholder="Low stock alert level (example: 5)" min="0">
                <textarea id="newTangibleFlavors" placeholder="Flavors, one per line&#10;Original&#10;Strawberry&#10;Mango"></textarea>
                <button type="button" onclick="addTangibleProduct()">Add Product</button>
                <p class="add-product-note">If no flavor is entered, Original will be used. Stock is tracked separately for each flavor.</p>
            </div>
        <?php endif; ?>

        <div id="drinkList"></div>
    </div>

    <script>
        const USER_ROLE = "<?php echo $_SESSION['role']; ?>";
    </script>
    <script src="js/tangible.js?v=20261217-1"></script>
</body>
</html>
