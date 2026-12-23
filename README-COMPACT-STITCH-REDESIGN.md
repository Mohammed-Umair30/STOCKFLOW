# STOCKFLOW — Compact Stitch-inspired redesign

This update uses the nine supplied Stitch screen exports as the visual reference and applies a shared compact visual system to the existing React/Vite application.

## Visual updates

- Warm paper/off-white workspace with forest-green primary actions and restrained semantic status colours.
- Compact 218px sidebar and a 54px single-row topbar. The duplicate horizontal module navigation and duplicate sidebar search have been removed to reclaim vertical space; the global module search remains.
- Shared compact page gutters, headings, card spacing, controls, table headers and table rows across the workspace modules.
- Settings appearance choices use separate aligned cards with their own previews, labels and selected-state indicator.
- Login and sign-up use the same warm neutral / forest-green identity.
- Design tokens are centralized in `frontend/src/design-tokens.json`.

## Existing functionality

The FastAPI backend, existing API service, authentication context, route structure, CRUD pages, and business logic are retained. Changes are limited to frontend presentation and Settings layout markup.

## Run locally

```powershell
cd frontend
npm install
npm run dev
```

Build:

```powershell
npm run build
```

## Validation note

The updated CSS and design-token JSON were parsed successfully. A full TypeScript/Vite build could not be completed in the packaging environment because dependency installation did not finish and React/Vite type packages were unavailable. Run `npm install` and `npm run build` locally to complete the build check.

## Design references

All nine original Stitch `code.html` and `screen.png` exports are preserved under `design-reference/stitch/` with the corresponding STOCKFLOW module mapping in `design-reference/DESIGN-IMPLEMENTATION-MAP.md`.
