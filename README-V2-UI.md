# STOCKFLOW UI Refresh v2

This update addresses the blank guest authentication screen and restructures the workspace header.

## Changes
- Fixed the missing `ThemeButton` component used by Login and Signup (the missing component caused a runtime render error on those routes).
- Rebuilt Login and Signup into a responsive split-panel authentication layout.
- Added an Amazon/eBay-inspired two-tier workspace header: global module search, account controls, theme switch, and horizontally scrollable quick module navigation.
- Kept the left sidebar for grouped module navigation and responsive mobile drawer behavior.
- Added persistent Light and Dark modes using the existing `inventory-theme` localStorage key.
- Added Light/Dark appearance selectors in Settings.
- Reduced excessive page padding, card spacing, table row height, and top whitespace.
- Preserved the existing React/Vite structure, route paths, auth calls, API services, and FastAPI backend source.

## Run
Frontend:
```powershell
cd frontend
npm install
npm run dev
```
Backend: use the existing backend setup and `.env.example`; create a local `.env` with your own credentials. Never commit `.env` or secrets.

A full production build was not confirmed in this environment because dependency installation was incomplete/timed out. Run `npm install` and `npm run build` locally to verify with your installed toolchain.
