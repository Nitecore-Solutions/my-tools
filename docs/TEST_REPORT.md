# Verification report — 12 Dec 2026

All tests were run locally on Windows with Node 24.13.0, npm 11.6.2, Expo SDK 57.

## 1. Screenshot audit

- 60 JPEG files in `C:\Users\CHAND\Downloads\images` (55 at 720×1600, 5 at 1080×2400).
- 0 byte-identical duplicates (SHA-256).
- 1 near-identical pair: `2.08.19 PM (1)` / `2.08.19 PM (2)` — same "Online ID Card Maker" form, differing only by a text-selection highlight vs a cursor handle. De-duplicated when cataloging the 59 distinct screens.

## 2. Backend API tests — 21/21 passed

`npm run test:backend` from the project root.

| Test | Result |
| --- | --- |
| Catalog (26 tools, 5 categories, 3 Hindi chips), search, filters, health, single tool | PASS |
| Add Name & Date | PASS |
| Photo Signature Joiner | PASS |
| Image to PDF (A4/Margins) | PASS |
| Age Calculator (26 y / 0 m / 2 d from 2000-12-10 → 2026-12-12) | PASS |
| Passport photo sheet | PASS |
| Image to 20KB (output within target) | PASS |
| PDF to JPG/PNG | PASS |
| Compress PDF | PASS |
| Image Resizer / MB to KB / Signature Resizer | PASS |
| Change Image Format / JPG Converter | PASS |
| Remove Background | PASS |
| PDF Editor | PASS |
| Poster Editor | PASS |
| Resume Maker — all 6 designs | PASS |
| Typing Test scoring | PASS |
| Marriage Bio Data — all 4 templates | PASS |
| ID Card Maker — all 5 templates (PDF + PNG) | PASS |
| All 6 govt resizers (NSDL ×2, RRB ×2, UPSC, SSC) | PASS |
| Job lookup + history | PASS |
| Error handling (400/404) | PASS |

Every processed output was fetched and validated: image dimensions via `sharp`, PDF magic bytes via `%PDF`, and output URLs proved reachable.

## 3. Mobile UI end-to-end (headless Chrome) — 26/26 passed

`npm run test:ui` (requires `npm run serve:web` and `npm run backend` running first).

Each of the 26 tools was opened from the home grid, given real files/text through the UI (file chooser exercised for images and PDFs), submitted to the API, and the success/result state was asserted. **26 passed, 0 failed, 0 page errors / console errors.**

Screenshots: `docs/screenshot-home.png`, `docs/screenshot-add-name-date-result.png`.

## 4. Build checks

- `npm run typecheck` — PASS (TypeScript strict mode).
- `npm run export:web` — PASS (3 bundles, 16 assets).
- `npx expo start -c --web --port 19006` — PASS: bundler cache cleared, Metro rebuilt, `HTTP 200` on port 19006. (The flag `--non-interactive` is not supported by Expo 57; use `CI=1` instead. Plain `expo start -c` works as expected.)

## 5. Known intentional approximations

- Screenshots depict a mobile-web UI. The replica uses native components with the exact brand colors, spacing, copy and the logo/card artwork cropped from the screenshots; 22 tool cards use a generated icon+label illustration because their previews were only partially visible.
- PDF template layouts (resume/biodata/ID card) are generated with `pdf-lib` using real data and all selectable designs; they reproduce structure and styling, not pixel-identical typography of every template.
- Poster editor supports adding/editing layers through buttons; free-form drag is not implemented.
- HEIC output falls back to PNG because `sharp` cannot encode HEIC.
- `Remove Background` uses a white-background chroma-key heuristic; it is not an AI segmentation model.
- No login/history/payment screens existed in the screenshots, so none were invented (jobs are stored server-side and queryable through the API).
