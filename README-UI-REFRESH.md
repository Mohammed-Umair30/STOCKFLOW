# STOCKFLOW — Ledger UI Refresh

This update follows the supplied evaluator design brief: a ledger-first interface for shopkeepers, prioritizing clarity, trust, dense information and low-friction daily use.

## What changed
- Replaced the decorative dark/gradient visual language with a paper-light, high-contrast workspace.
- Reduced sidebar width, navigation padding, topbar height, page gutters and repeated vertical gaps.
- Tightened headings, metric cards, forms, buttons, tables and table rows to expose more useful information without reducing text below readable sizes.
- Removed decorative glow, oversized shadows, 3D hover tilt and large gradient panels from workspace pages.
- Standardized status colors around clear semantic meanings and added tabular number styling.
- Added RTL typography hooks using Noto Naskh Arabic and Noto Nastaliq Urdu, plus IBM Plex Sans for English and figures.
- Added `frontend/src/design-tokens.json` documenting the palette, typography, spacing and layout tokens.
- Set Paper Light as the only available theme for this evaluator iteration.
- Preserved the existing React + Vite application architecture, FastAPI backend, route structure, API service calls, authentication flow and business logic.

## Run locally

### Backend
Use the existing backend setup. Create `backend/.env` from `backend/.env.example` and enter your own database credentials and secrets.

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

Production build:
```powershell
npm run build
```

The archive excludes `node_modules`, Python virtual environments, build output, Git internals and local `.env` files.
