# StockFlow UI Refresh v4

## What changed

- Replaced the accumulated, conflicting stylesheet overrides with one consolidated design system in `frontend/src/index.css`.
- Standardized the workspace sidebar, topbar, navigation, content gutters, page canvas, cards, forms, and tables.
- Standardized list/report/dashboard pages to a shared wide content canvas while keeping create/edit/detail flows at a controlled reading width.
- Rebuilt the light and dark theme tokens so surfaces, text, borders, navigation, cards, tables, and form controls respond to the same theme variables.
- Updated `ThemeContext` to apply the saved theme before first paint and synchronize theme changes across browser tabs.
- Kept the existing React pages, authentication, API service, backend, database models, migrations, and business logic unchanged.
- Added responsive sidebar and topbar behavior for tablet and mobile layouts.

## Files changed

- `frontend/src/index.css`
- `frontend/src/context/ThemeContext.tsx`
- `frontend/src/App.tsx` (workspace layout metadata only)

## Validation

- CSS parsed successfully with `tinycss2` (no top-level parse errors).
- A full Vite/TypeScript build could not be completed in this environment because npm registry packages were unavailable and `npm ci` timed out. Run `npm ci` followed by `npm run build` locally before deployment.

## Local verification

```bash
cd frontend
npm ci
npm run build
npm run dev
```

Check the dashboard, all inventory/operations pages, report page, settings page, create/edit/detail screens, and both themes at desktop, tablet, and mobile widths.
