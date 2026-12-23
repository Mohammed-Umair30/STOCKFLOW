# STOCKFLOW — Stitch Design Reference Map

The nine supplied Stitch exports are preserved under `design-reference/stitch/`.

| STOCKFLOW module | Stitch reference | Implementation intent |
|---|---|---|
| Dashboard | Operations Dashboard | Dense operational overview, compact KPIs, priority/replenishment and activity panels |
| Products | Products & Catalog | Compact product ledger, concise filters, aligned stock/status/actions |
| Suppliers | Suppliers & Mills | Supplier ledger with compact operational summary and readable contacts |
| Customers | Customers & Wholesale | Customer accounts and balance-oriented compact ledger |
| Orders | Sales Orders & Fulfillment | Order queue with compact statuses and totals |
| Purchases | Purchases & Reorders | Purchase/reorder queue with supplier and ETA information |
| Stock Movements | Stock Movements & Levels | Timestamped stock movement ledger and movement summaries |
| Reports | Reports & Analytics | Compact analytics cards, charts and ranked tables |
| Settings | Workspace & Inventory Settings | Compact settings panels and clearly separated theme choices |

## Shared visual rules

- Warm paper background, white working surfaces, forest-green primary accent.
- Compact sidebar and single-row topbar; duplicate quick-navigation row removed.
- Consistent page gutters, card borders, control heights and table row rhythm.
- Dense table rows and reduced card padding to keep the working area visible on a standard desktop viewport.
- Login and sign-up retain the same brand palette and typography.
- Light and dark themes use paired semantic tokens.

The original FastAPI backend, route handlers, data models, API service, auth context and business operations are retained. UI-only layout and style adjustments are in the frontend.
