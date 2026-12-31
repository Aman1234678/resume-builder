# Resume Builder

Offline-first resume builder: edit in a form, preview on a live A4 page, pick one of three templates, reorder sections, export a text-selectable PDF, and save/restore your work as JSON. React + Vite + plain CSS. No backend, no external APIs, and fonts (Inter, Lora via `@fontsource`) are bundled locally.

## Setup
Requires Node 18+.
```bash
npm install          # one-time, needs internet
npm run dev          # http://localhost:5173
```
For the offline-capable build:
```bash
npm run build && npm run preview     # http://localhost:4173
```
After the first load of the built app, a small service worker (`public/sw.js`) caches it, so it reloads and works with no network. (Service workers only run in the production build on localhost/HTTPS.) The dev server also works offline once dependencies are installed.

## Using it
- **Template buttons** (top bar): Minimal, Modern two-column, Academic.
- **Section order** panel: drag rows, or focus a row's ↑ / ↓ buttons and press Enter or Space. A screen-reader announcement confirms each move. In the two-column template, Skills, Languages and Certifications sit in the sidebar; the order within each column follows your order.
- **Export PDF** opens the browser print dialog. Choose **Save as PDF**, paper size **A4**, margins **Default/None** (the page sets its own 14 mm margins), and leave "Headers and footers" off. Output is real text, so it is selectable and copyable.
- **Save** stores the resume in this browser's localStorage (it also auto-saves on every edit). **Export JSON / Load JSON** give you a portable backup. **Load sample resume** fills in `sample-data/sample-resume.json`.
- Imported files are validated; problems are listed in a red banner and your current resume is left untouched.

## JSON format
`{ "app": "resume-builder", "version": 1, "template": "minimal|modern|academic", "order": [section keys], "data": { basics, summary, experience[], education[], projects[], skills[], certifications[], achievements[], languages[] } }`. See `sample-data/sample-resume.json`.

## How pagination works
The preview is one continuous A4-wide sheet with red guide lines at approximate page breaks. The PDF is produced by the browser's paginator using `@page { size: A4; margin: 14mm }` and `break-inside: avoid` on entries, bullets and headings (`break-after: avoid`), so entries move to the next page instead of splitting. The red guides are an estimate; the print dialog preview is authoritative. A single very long entry can still split.

## Tests
```bash
npm test                      # unit tests: validation, JSON round-trip, error messages
npm run build && python3 tests/e2e.py   # browser tests (needs: pip install playwright && playwright install chromium; poppler-utils)
```
The e2e script checks: multi-page A4 PDF for all three templates, extractable text, no UI controls in the PDF, templates differ, button/keyboard/drag reordering and PDF order, JSON export → clear → import round trip, validation errors, reload persistence, offline reload and editing, and mobile tab switching.

## Known limitations
- Print dialog options (Save as PDF, headers/footers) are controlled by the browser; the app cannot preset them.
- The Modern template's sidebar tint does not extend onto page 2+ (it uses a divider line instead) to keep pagination reliable.
- Firefox/Safari print is supported but was not tested here; Chromium was.
