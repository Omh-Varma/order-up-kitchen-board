# AI Use Log

Template for logging how AI tools were used while building this project. Add one row per meaningful AI-assisted session.

| # | Date | Tool / Model | What it was used for | Files touched | Prompt / instruction (short) | Outcome | Human review notes |
|---|------|--------------|----------------------|---------------|------------------------------|---------|--------------------|
| 1 | 2026-12-31 | Bolt (build agent) | Scaffolded the full app: theme, data layer, board, modals, weather strip, docs | `src/App.tsx`, `src/components/*`, `src/lib/*`, `tailwind.config.js`, `README.md` | "Build Order Up: kitchen-ticket project manager with drag-and-drop board, localStorage, Open-Meteo weather strip, parse-chat modal" | App builds and runs; board, form, filters, chat parser, weather strip all implemented | Verified build passes; drag-and-drop and mobile move buttons tested in preview |

## Notes for future entries

- Log AI use honestly — include failed attempts and what was fixed.
- Anything AI generated that shipped to users should list the files it landed in.
- Note any manual rewrites made after the AI pass so the log reflects the real authorship split.
