# StockFlow Frontend

A React + TypeScript + Vite frontend for the StockFlow inventory management system.

## What's included

- Responsive workspace shell with a collapsible desktop sidebar and mobile navigation drawer.
- Navigation links for Dashboard, Products, Suppliers, Customers, Orders, Purchases, Stock Movements, Reports & Analytics, and Settings.
- Role-aware navigation: admin-only reports are hidden from staff accounts.
- Animated page transitions and interactive navigation states.
- Dark and light themes, persisted using the existing `inventory-theme` local-storage key.
- Existing authentication, token refresh, API service, and module pages retained.

## Run locally

1. Open this `frontend` folder in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Ensure the FastAPI backend is running.
4. If your backend is not at `http://localhost:8000/api/v1`, create a `.env` file in this folder:

   ```env
   VITE_API_URL=http://localhost:8000/api/v1
   ```

5. Start the frontend:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Build

```bash
npm run build
```

## Notes

- API endpoints and payloads were not changed by this UI update.
- The backend remains responsible for authorization. Hiding admin-only navigation in the frontend is a usability measure, not a security boundary.
- Module access continues to be enforced by the existing protected routes and FastAPI dependencies.
