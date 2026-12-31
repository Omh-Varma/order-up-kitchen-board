# Order Up

Kitchen-ticket task board for a 48-hour college club event sprint (To Do, In Progress, Served rails, drag-and-drop + mobile move buttons, custom chefs, `localStorage` persistence, and group-chat parser).

## Features
- **Board:** 3 rails (To Do, In Progress, Served) with desktop drag-and-drop and mobile move buttons.
- **Tickets:** Monospace IDs (`#TKT-104`), priority stamps, relative deadlines, `OVERDUE` badge, notes, edit/delete, and undo toasts.
- **Form & Chef Lineup:** Slide-over create/edit modal with validation, custom `+ Chef` chips, and chef/priority/search/sort filters.
- **Group Chat Parser:** Paste messy chat lines (or load sample chat), edit drafts, and approve into To Do.

## Setup
npm install
npm run dev
No backend or auth; uses `localStorage` (`orderup.tickets.v1`) with an in-memory fallback and Reset Demo Data.

## Weather API & Offline Fallback
Calls [Open-Meteo](https://open-meteo.com/en/docs) for Vellore (`12.9165, 79.1325`, 3-day max temp & rain %, alert at ≥40%). Offline, slow (>8s), or malformed responses show a fallback/Retry state while the board stays usable.

## Stack & AI Usage
React 18, Vite, TypeScript, Tailwind CSS, Lucide. See `AI_USE.md`.
