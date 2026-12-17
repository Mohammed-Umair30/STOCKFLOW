# STOCKFLOW UI Refresh

This package keeps the existing FastAPI backend and React frontend source while adding a premium visual layer.

## UI updates
- Six persistent appearance themes: Midnight, Pearl, Royal Purple, Ocean Blue, Emerald, and Cyber Neon.
- Theme selection is available in Settings and is stored under the existing `inventory-theme` localStorage key.
- Refined workspace background, sidebar, navigation, surfaces, tables, form focus states, responsive spacing, and hover depth.
- Subtle perspective/3D card hover treatment and animated brand highlight.
- Existing routes, API service calls, authentication context, page components, and business workflows were retained.

## Run locally

### Backend
Follow the existing `backend/README`/project setup and configure your own `backend/.env` from `.env.example`.

### Frontend
```bash
cd frontend
npm ci
npm run dev
```

To create a production build:
```bash
npm run build
```

The source archive intentionally excludes local virtual environments, `node_modules`, generated `dist` output, Git internals, and the local backend `.env` file. This keeps the archive portable and avoids shipping machine-specific dependencies or secrets.
