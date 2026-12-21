<?php include("auth_check.php"); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="<?php echo csrf_token(); ?>">
    <title>Tournaments - Champions Arena</title>
    <link rel="stylesheet" href="css/tournaments.css">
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
<section class="tournaments">
    <h2>Tournaments</h2>
    <div class="tournament-card">
        <h3>Random Draw from Customers</h3>
        <p>Select a random customer from the saved customers list.</p>
        <button onclick="drawCustomer()">Draw Customer</button>
        <div id="customerDrawResult" class="draw-result"></div>
    </div>
    <div class="tournament-card">
        <h3>Manual Participants Draw</h3>
        <p>Enter participant names, one name per line.</p>
        <textarea id="participantsInput" placeholder="Example:&#10;Ali&#10;Sara&#10;Karim&#10;Maya"></textarea>
        <div class="tournament-actions">
            <button onclick="drawParticipant()">Draw One Winner</button>
            <button onclick="makeTeams()">Divide Into Teams of 2</button>
        </div>
        <div id="manualDrawResult" class="draw-result"></div>
        <div id="teamsResult" class="teams-result"></div>
    </div>
    <div class="tournament-card">
        <h3>Animated Team Draw</h3>
        <p>Enter names, choose team size, and run an exciting draw.</p>
        <textarea id="animatedParticipantsInput" placeholder="Enter names, one per line"></textarea>
        <label>People per Team:</label>
        <input type="number" id="teamSizeInput" value="2" min="2" class="team-size-input">
        <div class="animated-draw-area">
            <div class="spin-box left-spin" id="leftSpinBox">?</div>
            <div class="vs-text">VS</div>
            <div class="spin-box right-spin" id="rightSpinBox">?</div>
        </div>
        <div class="tournament-actions">
            <button onclick="startAnimatedTeamDraw()">Run Draw</button>
            <button onclick="resetAnimatedDraw()">Reset Draw</button>
        </div>
        <div id="animatedDrawStatus" class="draw-result"></div>
        <h4 class="formed-title">Formed Teams</h4>
        <div id="formedTeamsResult" class="teams-grid"></div>
    </div>
</section>
<script src="js/tournaments.js?v=20261217-1"></script>
</body>
</html>
