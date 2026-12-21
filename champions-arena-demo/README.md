# Champions Arena — Public Demo

A PHP/MySQL business-management application for gaming centers, presented as a read-only portfolio demonstration.

**[Live demo](https://aymanezzeldine.infinityfree.me/)** · **[Developer portfolio](https://aymanezzeldine.infinityfree.me/portfolio/)**

> This repository contains the separate public demonstration, not the private operational system. All database records are fictional. Administrative writes, authentication setup, backup and restoration are intentionally excluded.

## What you can explore

| Module | Function |
| --- | --- |
| Dashboard | Sample-day sales, gift totals and stock warnings |
| Waiting list | View pending customers and items |
| Reports | Date filtering, literal search, 50-row server-side pages, totals and year/month/day drill-down |
| Monthly summary | Monthly sales, costs and expenses |
| Inventory and prices | Browse products, configured prices and stock |
| Customers | Search fictional customer records |
| Tournaments | Explore the tournament interface and sample winners |
| Deleted reports | Browse fictional archived transactions |

## Architecture

```mermaid
flowchart LR
    A["PHP pages + HTML/CSS"] --> B["Vanilla JavaScript"]
    B -->|"GET requests / JSON responses"| C["PHP API endpoints"]
    C --> D["Report helpers and MySQLi"]
    D -->|"Read-only session"| E[("Dedicated demo database")]
```

- **Frontend:** HTML, CSS, JavaScript.
- **Backend:** PHP, MySQLi and JSON endpoints.
- **Database:** MySQL/MariaDB; isolated `ca_demo_*` tables and a demo marker.
- **Hosting:** Apache-compatible PHP hosting.

### Engineering case study: faster reports

The original report workflow loaded the full transaction history at once. The improved application filters dates in SQL, uses indexes on date and ID, searches matching rows, and returns at most 50 records per page. Aggregate queries compute totals for the entire matching range rather than the visible page alone.

The local operational application was also improved with validated price updates and atomic report deletion with an archive record. These write features are described in the portfolio, but are not included in this public repository.

### Public demo safeguards

- Data is fictional and stored independently from the operational database.
- Write endpoints, real user accounts, database backup tools and restore tools are omitted.
- API requests allow only GET and HEAD. Browser controls for permanent changes are disabled.
- The database connection checks a demo marker and requests a read-only session.
- The repository includes a placeholder configuration only.
- Apache rules deny direct access to configuration files. For stronger isolation, use database credentials with SELECT-only permissions.

These safeguards apply to the demo only; this is not a production-security certification. The "admin" display role in the public demo is a virtual role for navigation, not real authentication.

## Project structure

```text
htdocs/
  api/                       JSON endpoints, reporting helpers and demo connection
  config/
    bootstrap.php            Demo configuration defaults
    settings.example.php    Placeholder connection configuration
  css/                       Styles
  js/                        Browser interactions
  index.php                  Dashboard entry point
  reports.php                Reporting interface
deployment/
  demo_database.sql          Synthetic database schema and fixtures
  check_demo.cjs              Mocked browser guard and packaging smoke test
docs/
  API.md                     Selected request examples and expected responses
  DEMO_CHECKLIST.md           Manual verification steps
```

## Local setup (XAMPP / Apache)

Requirements: PHP 8 with MySQLi and mysqlnd, Apache with .htaccess enabled, and MySQL or MariaDB with read-only transaction support. Node.js 18+ is optional for the mocked test.

1. Download or clone this repository. Keep the entire repository outside the server web root (the SQL fixture must not be publicly served).
2. Start Apache and MySQL using XAMPP or equivalent.
3. Create a **new empty database**, for example `champions_arena_demo`, in phpMyAdmin.
4. Import `deployment/demo_database.sql` into that database once. Never import this file into a real business database.
5. Copy the contents of `htdocs/` (including hidden `.htaccess` files) to a new folder, e.g. `C:\xampp\htdocs\champions-arena-demo\`.
6. In that installed folder, copy `config/settings.example.php` to `config/settings.php`. Fill in your database host, name, username and password privately. Keep the existing purpose marker. Prefer a SELECT-only database user for the demo application.
7. Open `http://localhost/champions-arena-demo/index.php`.

The synthetic data is anchored to 17 December 2026 so the default reports remain useful as the calendar changes. The fixture is not an idempotent migration; use a fresh demo database for a clean reinstall.

For hosting, copy only the application files inside `htdocs/` to the chosen web root, and import the SQL separately. Use that host's MySQL connection details. Never push the configured settings file to Git.

## Checks

From the repository root:

```sh
node deployment/check_demo.cjs
```

This mocked smoke test checks GET and POST behavior in the JavaScript request guard, the expected absence of selected write endpoints and the placeholder configuration. It does not run against a live PHP/MySQL server.

For live checks, follow [the manual checklist](docs/DEMO_CHECKLIST.md). Selected read API examples are in [API documentation](docs/API.md).

## Author

Ayman Ezzedine — [Portfolio](https://aymanezzeldine.infinityfree.me/portfolio/) · [GitHub](https://github.com/AymanEzzdine) · [LinkedIn](https://www.linkedin.com/in/ayman-ezzdine-073869333/)
