# Selected demo API routes

Paths are relative to the deployed application root. Use the browser on the same site. The routes below use GET; permanent writes are not supported.

| Endpoint | Query parameters |
| --- | --- |
| `api/reports/dashboard_summary.php` | No parameters |
| `api/reports/tangible_report.php` | `from`, `to` (YYYY-MM-DD), `search`, `page` |
| `api/reports/intangible_report.php` | Same report filters |
| `api/reports/global_drilldown.php` | `type=years`, or `type=months&year=2026`, or `type=days&year=2026&month=12` |
| `api/waiting/get_waiting_list.php` | No parameters |
| `api/customers/get_customers.php` | Optional `search` |
| `api/prices/get_prices.php` | No parameters |
| `api/monthly_summary/get_summary.php` | `year=2026&month=12` |

Example:

```text
api/reports/tangible_report.php?from=2026-12-17&to=2026-12-17&page=1
```

The report response has `status` and a `data` object with `rows`, `summary`, `page`, `pages`, `total`, `page_size`, `from` and `to`. The default report date is fixed to the sample day. Invalid date/search/page inputs return a 400 response; unavailable demo configuration returns a 503 response. Other endpoint errors may use a different status or return an error field in the JSON response.
