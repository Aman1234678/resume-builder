# Prompts

## Original brief (summary)
Act as a senior frontend developer and UI/UX designer. Build an offline-first Resume Builder with React + Vite + JavaScript + CSS: a form (contact, summary, education, skills, experience, projects, certifications, achievements, languages), a live multi-page A4 preview, three templates (minimal, modern two-column, traditional academic), drag-and-drop plus keyboard section reordering, PDF export via print styles with selectable text, local save, JSON export/import with validation, split-screen desktop and tabbed mobile layout. No backend or paid/external APIs; bundle fonts locally. Deliver runnable project, README.md, sample data, prompts.md; build form and preview first, then templates, reordering, PDF, persistence; run and test every requirement. Package as a zip for Antigravity.

## Build sequence
1. Data model + validation (`src/data.js`): section keys, per-section field schema, JSON export/import with error messages.
2. Form and live preview (`Form.jsx`, `Resume.jsx`, `App.jsx`) with add/edit/delete/move entries.
3. Templates: one data-driven renderer, three CSS identities (hairline sans, tinted-header two-column, centred serif small-caps).
4. Section reordering: HTML5 drag and drop plus ↑/↓ buttons and an aria-live announcement.
5. PDF: `window.print()` with `@page` A4 margins, `break-inside: avoid`, all app chrome hidden in print.
6. Persistence: localStorage autosave, explicit Save, JSON download/upload, service worker for offline reloads.
7. Verification: `tests/data.test.mjs` (unit) and `tests/e2e.py` (Playwright + poppler) against the production build.

## Follow-up prompts you can use
- "Add a fourth template with a coloured sidebar that repeats on every page."
- "Add show/hide toggles per section."
- "Add a photo upload (stored as a data URL in the JSON)."
