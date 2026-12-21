<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Waiting List - Champions Arena</title>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/waiting_list.css">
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

<main class="waiting-page">
    <section class="waiting-header">
        <h1>⏳ Waiting List</h1>
        <p>Register unpaid tangible/intangible items, add notes, then move them to reports when paid.</p>
    </section>

    <section class="waiting-card add-person-card">
        <h2>Add Name</h2>
        <div class="inline-form">
            <input type="text" id="customerName" placeholder="Customer name or note reference">
            <button type="button" onclick="addWaitingCustomer()">Add Name</button>
        </div>
    </section>

    <section id="waitingCustomers" class="waiting-customers"></section>
</main>

<div id="itemModal" class="waiting-modal hidden">
    <div class="waiting-modal-card">
        <button type="button" class="modal-close" onclick="closeItemModal()">×</button>
        <h2>Add Pending Item</h2>
        <input type="hidden" id="selectedWaitingCustomerId">

        <label>Type</label>
        <select id="waitingItemType" onchange="renderWaitingItemOptions()">
            <option value="tangible">Tangible</option>
            <option value="intangible">Intangible</option>
        </select>

        <div id="waitingItemOptions"></div>

        <label>Note</label>
        <textarea id="waitingItemNote" placeholder="Example: Ali - Pepsi not paid yet"></textarea>

        <button type="button" class="primary-btn" onclick="addWaitingItem()">Save Pending Item</button>
    </div>
</div>

<script src="js/waiting_list.js?v=20261217-1"></script>
</body>
</html>
