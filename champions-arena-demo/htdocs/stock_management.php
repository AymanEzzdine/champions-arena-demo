<?php include("admin_only.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Stock Management - Champions Arena</title>
    <link rel="stylesheet" href="css/tangible.css">
    <link rel="stylesheet" href="css/stock_management.css">
    <script src="js/security.js?v=demo1"></script>
<link rel="stylesheet" href="css/portfolio_demo.css?v=demo1">
</head>
<body>
<div class="portfolio-demo-banner" role="note"><strong>Portfolio demo · Ayman Ezzdine</strong><span>Fictional sample data · Read-only mode · No real customer information</span><a href="index.php">Dashboard</a></div>
    <header class="navbar simple-nav">
        <h1>🎮 Champions Arena</h1>
        <nav>
            <a href="tangible.php">Back to Tangible</a>
            <a href="products.php">Back to Products</a>
        </nav>
    </header>

    <div class="stock-page-container">
        <div class="stock-page-header">
            <div>
                <h1>📦 Stock Management</h1>
                <p id="selectedProductLabel">Loading product stock...</p>
            </div>
            <a class="back-button" href="tangible.php">← Back</a>
        </div>

        <div id="stockMessage" class="stock-message"></div>

        <div class="stock-table-wrapper">
            <table class="stock-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Flavor</th>
                        <th>Current Stock</th>
                        <th>Low Stock Alert</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="stockRows">
                    <tr>
                        <td colspan="6">Loading...</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>

    <script src="js/stock_management.js?v=20261217-1"></script>
</body>
</html>
