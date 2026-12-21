<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Gift Products - Champions Arena</title>
    <link rel="stylesheet" href="css/style.css">
    <script src="js/security.js?v=demo1"></script>
<link rel="stylesheet" href="css/portfolio_demo.css?v=demo1">
</head>
<body>
<div class="portfolio-demo-banner" role="note"><strong>Portfolio demo · Ayman Ezzdine</strong><span>Fictional sample data · Read-only mode · No real customer information</span><a href="index.php">Dashboard</a></div>
<header class="navbar">
    <h1>🎮 Champions Arena</h1>
    <nav>
        <a href="products.php">Back to Products</a>
    </nav>
</header>
<div class="products-page">
    <h1>Choose Gift Type</h1>
    <p class="page-note">Gift items use the same Product list, but every Gift sale is saved with 0 LBP.</p>
    <div class="product-cards">
        <a href="tangible_gift.php" class="product-card">🥤<span>Tangible Gift</span></a>
        <a href="intangible_gift.php" class="product-card">🎮<span>Intangibles Gift</span></a>
    </div>
</div>
</body>
</html>
