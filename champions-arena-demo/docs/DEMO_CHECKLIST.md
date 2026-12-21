# Manual demonstration checklist

Use only the synthetic database.

1. Open the dashboard and verify that sample totals and stock warnings load.
2. Browse the waiting list and customer search.
3. Open Reports and confirm the date is 2026-12-17. The tangible report should return a 50-row first page from 58 matching records. Go to the next page and verify totals remain unchanged.
4. Search for a product and change the date filter. Verify that the result count updates.
5. Browse global reports by year, month and day, then Monthly Summary and Deleted Reports.
6. Open Prices, Products and Stock Management. Verify that the demo does not save changes.
7. Confirm direct access to `config/settings.php` is blocked by Apache; confirm SQL files are not on the web server.
8. In the browser developer tools, confirm a POST request to an existing read API is rejected with HTTP 405; do not test against the private business system.
9. Test the public URL in a private browser window and on a phone.

## Suggested screenshots for GitHub

After verifying the live deployment, take three screenshots of the public demo only: dashboard, paginated reports, and waiting list or stock management. Crop away browser account details. Save them in `docs/screenshots/` and add Markdown image links from the README.

No screenshots are included in this package because real screenshots of the hosted page still need to be captured.
