<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Customers - Champions Arena</title>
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
<section class="customers" id="customers">
    <h2>Customers</h2>
    <div class="customer-form">
        <input type="text" id="fullName" placeholder="Full Name">
        <input type="text" id="phoneNumber" placeholder="Phone Number">
        <input type="number" id="playHours" placeholder="Play Hours" min="0" step="0.5">
        <button onclick="addCustomer()">Add Customer</button>
    </div>
    <div class="search-box">
        <input type="text" id="searchCustomer" placeholder="Search by name or phone number" oninput="loadCustomers()">
    </div>
    <div id="customersList"></div>
</section>
<script>const USER_ROLE = "<?php echo $_SESSION['role']; ?>";</script>
<script src="js/customers.js?v=20261217-1"></script>
</body>
</html>
