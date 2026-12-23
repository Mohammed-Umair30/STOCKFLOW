# STOCKFLOW Consistent Compact Redesign

## UI changes
- Standardized action controls to 32px height across module list pages.
- Normalized page gutters, heading rhythm, card padding and inter-section gaps.
- Converted large KPI tiles on Suppliers, Customers, Orders, Purchases and Stock Movements into compact horizontal metric strips.
- Reduced table header and row padding to increase first-viewport record visibility.
- Reduced search/filter panel padding and input heights.
- Compact stock movement date filters.
- Product page action buttons use the same dimensions as other module actions.

## Preserved
- React/Vite frontend and FastAPI backend.
- Existing API calls, routes, authentication, CRUD handlers and data models.
- Existing pagination settings (10 records per page where already configured).

## Run
From the project root:
```powershell
cd frontend
npm install
npm run dev
```

Production build:
```powershell
npm run build
```

Build status: not run in the packaging environment because frontend dependencies are not installed there.
