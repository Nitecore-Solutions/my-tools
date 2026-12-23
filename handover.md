# Project Handover — Bharat Job Result Tool

**Prepared:** 2026-12-23  
**Workspace:** `F:\Company-Nitecore\tool-app`  
**Version:** 1.0.0 (private monorepo-style project, no git repository)  
**Status:** Connected to live MongoDB Atlas (`cluster0.o8v0een`) and Cloudinary (`majztkd8`); all 21 backend API tests and 26/26 browser UI tests pass against those services (23 Dec 2026). 27 canonical templates/brand assets uploaded to Cloudinary. Local git repository initialized with an initial commit; no git remote, no Vercel/Play Store deployment yet.

---

## 1. What this project is

A working replica of a 60-screen screenshot walkthrough of the *Bharat Job Result Tool* (branded `BHARATJOBRESULT.COM`): **26 tools** spanning image conversion/resizing, PDF utilities, form/document generators, government exam photo/signature resizers, and utilities. It consists of:

- **Expo / React Native / TypeScript mobile client** (`mobile/`) — Android, iOS, and Web (React Native Web).
- **Node / Express API** (`backend/`) — designed to run locally as plain Node or on Vercel as a single serverless function, with optional MongoDB Atlas + Cloudinary.
- **Docs & verification helpers** (`docs/`) — test report, headless-Chrome E2E runner, static web server, reference screenshots.

The neighbouring `Meet-app` (PagalPagal) in `F:\Company-Nitecore` was **not modified**. Brand assets (logo + 4 card illustrations) in `mobile/assets/tools/` were cropped from the original screenshots.

---

## 2. Repository layout

```
tool-app/
├─ package.json                  # root scripts (delegates to mobile/backend) + playwright devDep
├─ README.md                     # overview, local run, infra Q&A
├─ DEPLOY.md                     # Atlas / Cloudinary / Vercel / domain / Play Store steps
├─ handover.md                   # this document
├─ .gitignore                    # ignores node_modules, dist, .expo, data/uploads, jobs.json, .env, *.log
│
├─ backend/
│  ├─ package.json               # Express 4, Mongoose 8, Cloudinary 2, multer 2, sharp, pdf-lib, pdf-to-img
│  ├─ .env.example               # all supported env vars
│  ├─ vercel.json                # all paths → api/index.js, 300 s timeout, 1024 MB
│  ├─ api/index.js               # Vercel serverless entry (awaits app.ready)
│  ├─ src/
│  │  ├─ config.js               # env parsing, defaults, feature flags
│  │  ├─ index.js                # local server bootstrap (port 4000)
│  │  ├─ server.js               # Express app factory, CORS, JSON/urlencoded, /files static, error handler
│  │  ├─ store.js                # MongoDB (Mongoose 'jobs' collection) OR local data/jobs.json
│  │  ├─ catalog.js              # SINGLE SOURCE OF TRUTH: 26 tools, categories, Hindi chips, extras
│  │  ├─ routes/tools.js         # all /api routes + multer memoryStorage upload
│  │  └─ services/
│  │     ├─ storage.js           # Cloudinary upload OR backend/data/uploads/ local fallback
│  │     ├─ processors.js        # switch(id) dispatching all 26 tool implementations
│  │     ├─ image.js             # sharp-based image pipeline (overlay, join, resize, compress, bg remove, poster, ID card)
│  │     └─ pdf.js               # pdf-lib + pdf-to-img (merge, render, compress, edit, resume, biodata, ID card)
│  ├─ tests/e2e.test.js          # 21 node:test cases covering all 26 tools
│  └─ data/
│     ├─ jobs.json               # local job metadata store (249 records from test runs, gitignored)
│     └─ uploads/                # 206 generated test output files (gitignored)
│
├─ mobile/
│  ├─ package.json               # Expo ~57.0.34, RN 0.86.3, React 19.2.3, React Navigation 7
│  ├─ app.config.ts              # app identity, Android package, permissions, splash, EAS web config
│  ├─ eas.json                   # development / preview (APK) / production (AAB) profiles
│  ├─ .env / .env.example        # EXPO_PUBLIC_API_BASE_URL
│  ├─ App.tsx / index.js         # SafeAreaProvider + NavigationContainer root
│  ├─ assets/tools/              # logo.png + 4 cropped card preview PNGs
│  ├─ dist/                      # built web export (served by docs/serve.js)
│  └─ src/
│     ├─ types.ts                # Field, Tool, Catalog, Extras, Output, RunResult, PickedFile
│     ├─ constants/              # config.ts (API_BASE), theme.ts (design tokens)
│     ├─ data/catalog.ts         # AUTO-GENERATED offline fallback snapshot of backend/src/catalog.js
│     ├─ services/               # api.ts (fetch, fallback catalog, downloads), picker.ts (image/PDF pickers)
│     ├─ navigation/             # AppNavigator.tsx (9 stack screens), routes.ts (7 special routes)
│     ├─ components/ui.tsx       # shared UI kit + ResultView + ToolCard
│     └─ screens/                # HomeScreen, ToolScreen + 7 bespoke screens
│
└─ docs/
   ├─ TEST_REPORT.md             # verification report dated 12 Dec 2026
   ├─ serve.js                   # static server for mobile/dist on :8081
   ├─ ui-e2e-all.js              # Playwright headless Chrome runner (26 cases)
   ├─ sample.pdf                 # test PDF fixture
   └─ *.png                      # reference screenshots + fail-*.png from earlier E2E runs
```

`backend/src/models/` is an empty leftover directory.

---

## 3. Architecture & data flow

```
Mobile (Expo RN / RN Web)
  │  GET /api/tools, /api/catalog/extras   (5 s timeout; falls back to bundled mobile/src/data/catalog.ts)
  │  POST /api/tools/:toolId  (multipart/form-data: text fields + files)
  ▼
Express API  (local src/index.js :4000  OR  Vercel api/index.js)
  │  1. multer.memoryStorage() — max 10 MB/file, 12 files, 40 fields (configurable)
  │  2. catalog.get(id) → processors.processTool(id, { files, body })
  │  3. image.js (sharp) / pdf.js (pdf-lib, pdf-to-img) → output buffers
  │  4. storage.uploadBuffer() → Cloudinary OR backend/data/uploads/
  │  5. store.create() → MongoDB 'jobs' collection OR backend/data/jobs.json
  ▼
Response: { jobId, toolId, status: 'done', outputs: [{ name, url, publicId, bytes, mime, provider }],
           result: object|null, durationMs }
```

Key design decisions:
- **Catalog-driven UI:** `backend/src/catalog.js` defines every tool's fields, action label, download label, tags, colors, presets, templates, typing lessons, etc. `HomeScreen` and `ToolScreen` render generically from `GET /api/tools`, with a bundled snapshot in `mobile/src/data/catalog.ts` for offline use.
- **7 bespoke screens** handle complex UI via `mobile/src/navigation/routes.ts`: `pdf-editor` → `PdfEditor`, `passport-size-photo` → `Passport`, `resume-maker` → `Resume`, `typing-test` → `Typing`, `marriage-bio-data` → `Biodata`, `online-id-card-maker` → `IdCard`, `poster-editor` → `Poster`. All other tools use the generic `Tool` screen.
- **Zero-config local mode:** with no `.env`, both MongoDB and Cloudinary are skipped; files are written to `backend/data/uploads/` and served at `GET /files/:name`, jobs are appended to `backend/data/jobs.json` (capped at the last 2,000 entries). Adding credentials switches providers with **no code changes**.
- **Serverless-safe:** on Vercel, all output is uploaded to Cloudinary (ephemeral filesystem cannot be relied on), and the serverless handler awaits `app.ready` before serving requests.

---

## 4. Tech stack

| Layer | Technologies |
| --- | --- |
| Mobile | Expo SDK 57 (~57.0.34), React Native 0.86.3, React 19.2.3, TypeScript 6.0 (strict), React Navigation 7 (native-stack), `lucide-react-native`, `expo-image-picker`, `expo-document-picker`, `expo-file-system/legacy`, `expo-sharing`, `react-native-web` |
| Backend | Node >= 20 (tested on Node 24.13.0 / npm 11.6.2), Express 4.21, Multer 2, CORS, dotenv, Mongoose 8.10 (MongoDB Atlas), Cloudinary 2.5, sharp 0.34, pdf-lib 1.17, pdf-to-img 4.5 |
| Testing / deployment | `node:test` (backend), Playwright 1.66 + local Chrome (UI E2E), Vercel (`vercel.json`), EAS CLI (`eas.json`) |

Design tokens (`mobile/src/constants/theme.ts`): primary indigo `#4F46E5`, green `#22C55E`, red `#DC2626`, page `#F4F6FB`, pill chips, dashed upload zones.

---

## 5. Local setup & run

Root `package.json` scripts:

| Script | Command | Notes |
| --- | --- | --- |
| `npm run backend` | `npm --prefix backend start` | API on `http://localhost:4000/api/health` |
| `npm start` | `npm --prefix mobile start` | Expo dev server; `npx expo start -c` recommended to clear cache |
| `npm run web` / `android` | Expo web / Android | Press `w` / `a` in Expo CLI |
| `npm run typecheck` | `tsc --noEmit` in `mobile/` | TypeScript strict mode |
| `npm run export:web` | `expo export --platform web` | Outputs to `mobile/dist` |
| `npm run test:backend` | `node --test tests/*.test.js` | 21 tests, all 26 tools |
| `npm run serve:web` | `node docs/serve.js` | Serves `mobile/dist` on `:8081` (portable `__dirname`-based root) |
| `npm run test:ui` | `node docs/ui-e2e-all.js` | 26 headless Chrome cases; auto-detects system Chrome or `CHROME_PATH` |

Typical local workflow:
```powershell
# Terminal 1
cd F:\Company-Nitecore\tool-app\backend
npm install
npm start

# Terminal 2
cd F:\Company-Nitecore\tool-app\mobile
npm install
npx expo start -c
```
For a physical device on the LAN, set `EXPO_PUBLIC_API_BASE_URL=http://<PC-LAN-IP>:4000` in `mobile/.env` and restart Expo with `-c`. `mobile/.env` currently points to `http://localhost:4000`.

> Note: Expo 57 does **not** support `--non-interactive`; use `CI=1` instead.

---

## 6. Configuration

### Backend (`backend/.env`, copy from `.env.example`; none required for local mode)

`backend/.env` is currently populated with live Atlas + Cloudinary credentials (gitignored, never commit it). The Atlas password contains `@` characters and **must stay URL-encoded** (`nitecore%40%40%40solutions`) in `MONGODB_URI`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `development` | Environment |
| `PORT` | `4000` | Local HTTP port |
| `PUBLIC_BASE_URL` | `http://localhost:4000` | Base for local `/files/...` URLs (Vercel uses request host) |
| `CORS_ORIGINS` | `*` | Comma-separated list or `*` |
| `MONGODB_URI` | empty | Enables MongoDB; empty → `data/jobs.json` |
| `MONGODB_DB` | `bharat_job_tool` | Database name |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | empty | All 3 required to enable Cloudinary; else local disk |
| `CLOUDINARY_FOLDER` | `bharat-job-tool` | Root folder for outputs |
| `MAX_UPLOAD_MB` | `10` | Per-file upload limit (multer) |
| `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX` | `60000`, `300` | Parsed in `config.js` but **not currently wired to middleware** |
| `DEV_FALLBACK` | `true` | Parsed in `config.js` but **unused** |

### Mobile (`mobile/.env`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | `http://localhost:4000` | API base URL baked into the bundle by Expo; also mirrored in `app.config.ts` `extra.apiBaseUrl` |

---

## 7. API reference

All routes are mounted under `/api` (`backend/src/routes/tools.js`). CORS allows `GET, POST, OPTIONS` with `Content-Type`. Errors are JSON `{ error, [code] }` with status 400 (validation / `MulterError`), 404 (unknown tool/job), 500 (internal).

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | `{ ok, service, storage: 'local'\|'cloudinary', database: 'local-json'\|'mongodb'\|'unavailable', tools: 26, uptime }` |
| `GET` | `/api/tools` | `{ tools, categories (5), hindiChips (3), meta }`; supports `?category=&q=&tag=` |
| `GET` | `/api/tools/:id` | `{ tool }` for a single catalog ID (404 if unknown) |
| `GET` | `/api/catalog/extras` | `{ typingLessons (15), idCardTemplates (5), bioDataTemplates (4), bannerIcons (13), resumeDesigns (6) }` |
| `POST` | `/api/tools/:id` | `multipart/form-data` execution → `{ jobId, toolId, status, outputs[], result, durationMs }` |
| `GET` | `/api/jobs/:jobId` | `{ job }` |
| `GET` | `/api/history?limit=` | `{ items, total }` (limit capped at 100, default 50) |
| `GET` | `/files/:name` | Local file serving (dev fallback only) |
| `GET` | `/` | Service index |

**Job record schema** (`store.js`): `jobId` (UUID, unique/indexed), `toolId` (indexed), `status` (default `'done'`), `fields` (string values truncated to 200 chars, `data:` prefixed keys stripped), `outputs` (array), `result` (object or null), `error`, `createdAt` (Date/index), `durationMs` (local JSON).

**Important:** the URL path in `POST /api/tools/:id` is always the **catalog tool ID** (e.g. `add-name-date`, `photo-signature-joiner`). Many catalog entries still contain a different `action.endpoint` string (see §11), which the mobile client ignores.

---

## 8. Tool catalogue (26 tools)

Categories: `all`, `image`, `pdf`, `govt`, `utility`. Hindi chips: `सरकारी रिजल्ट`, `सरकारी काम`, `सरकारी योजना`.

| # | Tool ID | Title | Category | Screen | Inputs / Processing |
| --- | --- | --- | --- | --- | --- |
| 1 | `add-name-date` | Add Name & Date | image | Tool | `image`, `name`, `date` → white bottom band with uppercase name + `DATE:` SVG overlay (JPG) |
| 2 | `photo-signature-joiner` | Photo Signature Joiner | image | Tool | `photo`, `signature` → stacked composite with gap (JPG) |
| 3 | `image-to-pdf` | Image to PDF | pdf | Tool | `images[]`, `pageSize` (A4/A5/Letter), `orientation`, `margin` mm → PDF |
| 4 | `age-calculator` | Age Calculator | utility | Tool | `dob`, `reference` → JSON: years, months, days, totalDays, weeks, hours, nextBirthday, daysUntilBirthday |
| 5 | `pdf-editor` | PDF Editor | pdf | PdfEditor | `pdf` + `edits` JSON (`texts`, `shapes`, `signatures`) → first-page edits (PDF) |
| 6 | `passport-size-photo` | Passport Size Photo | image | Passport | `image` → 413×531 crop tiled into 2×4 sheet (PNG) |
| 7 | `image-to-20kb` | Image to 20KB | image | Tool | `image`, `targetKb` → iterative quality/scale compression (JPG) |
| 8 | `pdf-to-jpg` | PDF to JPG | pdf | Tool | `pdf`, `format` (PNG/JPG/WEBP/GIF) → one output per page (`page-N.ext`) |
| 9 | `compress-pdf` | Compress PDF Size | pdf | Tool | `pdf`, `targetKb` (100–500) → rasterize pages, compress to per-page budget, rebuild A4 PDF |
| 10 | `image-resizer` | Image Resizer | image | Tool | `image`, `width`, `height`, `unit` (Pixels/Inches/Cm/Mm), `dpi`, `targetKb` → JPG |
| 11 | `change-image-format` | Change Image Format | image | Tool | `image`, `format` (PNG/JPG/GIF/WEBP/HEIC) → converted buffer |
| 12 | `signature-resizer` | Signature Resizer | image | Tool | `image`, `width`=140, `height`=60, `dpi`=200, `targetKb`=15, `filename` → JPG |
| 13 | `remove-background` | Remove Background | image | Tool | `image` → white/light-background chroma-key alpha removal (PNG) |
| 14 | `mb-to-kb` | MB to KB | image | Tool | Same processor as `image-resizer`; different UI units |
| 15 | `jpg-converter` | JPG Converter | image | Tool | `image`, `fixedFormat: 'JPG'` → flattened JPEG |
| 16 | `poster-editor` | Poster Editor | image | Poster | `layers` JSON (text/image/circle/rounded/rectangle), `background`, `width`, `height` → PNG |
| 17 | `resume-maker` | Resume Maker | pdf | Resume | `data` JSON + `design` 1..6 → multi-section A4 PDF |
| 18 | `typing-test` | Typing Practice Test | utility | Typing | `lesson` 1..15, `text`, `typed`, `seconds` → JSON accuracy/wpm/rawWpm/lesson/title |
| 19 | `marriage-bio-data` | Marriage Bio Data | pdf | Biodata | `data` JSON, `template` 1..4, `icon` → A4 PDF (personal/family/contact) |
| 20 | `online-id-card-maker` | Online ID Card Maker | pdf | IdCard | `data` JSON, `template` 5 themes, optional `photo` → **PDF + PNG** (2 outputs) |
| 21 | `nsdl-pan-signature` | NSDL PAN Signature Resize | govt | Tool | Preset 20×45 mm, 200 DPI, 30 KB |
| 22 | `nsdl-pan-photo` | NSDL PAN Photo Resizer | govt | Tool | Preset 35×25 mm, 200 DPI, 30 KB |
| 23 | `rrb-signature` | RRB Signature Resizer | govt | Tool | Preset 140×60 px, 200 DPI, 40 KB |
| 24 | `rrb-photo` | RRB Photo Resizer | govt | Tool | Preset 320×240 px, 200 DPI, 40 KB |
| 25 | `upsc-photo` | UPSC Photo Resizer | govt | Tool | Preset 413×531 px, 300 DPI, 100 KB |
| 26 | `ssc-signature` | SSC Signature Resizer | govt | Tool | Preset 140×60 px, 200 DPI, `targetKb` chip 10/20 KB |

Preset govt tools all route through the same `case` group in `processors.js` using `tool.preset` from the catalog (overridable by posted body fields).

**Catalog extras:**
- 15 typing lessons (Easy/Medium/Hard) in `catalog.js` `typingLessons`.
- 5 ID card themes (`College`, `Sch Blue`, `Sch Green`, `Inter Blue`, `Press ID`).
- 4 bio-data templates (`Bio Data 1`–`4`), 13 banner icons.
- 6 resume designs (`Classic Yellow`, `Sidebar Blue`, `Elegant Serif`, `Bold Modern`, `CV Formal`, `Executive`).

---

## 9. Deployment

See `DEPLOY.md` for the full click-by-click guide. Summary:

1. **MongoDB Atlas M0 (free, 512 MB):** create cluster + DB user + `0.0.0.0/0` network access; copy `mongodb+srv://` URI. Used only for job metadata; auto-pauses after 30 days of no connections.
2. **Cloudinary (free, 25 monthly credits):** copy cloud name, API key, API secret. Backend signs uploads server-side; PDFs use `resource_type: raw` (count against storage).
3. **Vercel backend:** from `backend/`, `npx vercel` then `npx vercel --prod` with env vars (`NODE_ENV=production`, `PUBLIC_BASE_URL`, `CORS_ORIGINS`, `MONGODB_URI`, `MONGODB_DB`, `CLOUDINARY_*`, `MAX_UPLOAD_MB=10`). `vercel.json` rewrites all paths to `api/index.js` (300 s, 1024 MB). Verify `/api/health` reports `storage: cloudinary`, `database: mongodb`, `tools: 26`.
4. **Custom domain:** Vercel Project → Settings → Domains → add `api.yourdomain.com`, set DNS, auto TLS. Then set `EXPO_PUBLIC_API_BASE_URL=https://api.yourdomain.com` in `mobile/.env`, rebuild/redeploy.
5. **Mobile builds:** `npm i -g eas-cli && eas login`; internal APK via `eas build --platform android --profile preview` (`npm run build:apk`); signed AAB via `npm run build:aab` (`production` profile). Play Store upload requires a $25 developer account and `eas credentials` upload key.
6. **Cost/compliance caveats:** Vercel Hobby is **non-commercial** — use Pro ($20/mo) if monetising or running ads. `/api/history` is unauthenticated and generated file URLs are public (add auth / signed URLs before public scale).

---

## 10. Verification status (live Atlas + Cloudinary, 23 Dec 2026)

| Check | Command | Result |
| --- | --- | --- |
| Connectivity | `GET /api/health` | `storage: cloudinary`, `database: mongodb`, `tools: 26` |
| Backend E2E | `npm run test:backend` | **21/21 passed** (~66 s with live providers); validates all 26 tools, Cloudinary output URLs, image dimensions via `sharp`, `%PDF` magic bytes, MongoDB job lookup/history, 400/404 handling |
| Mobile typecheck | `npm run typecheck` | **PASS** (strict TypeScript) |
| Mobile web export | `npm run export:web` | **PASS** (3 bundles, 16 assets in `mobile/dist`) |
| Browser UI E2E | `npm run test:ui` | **26/26 passed, 0 page/console errors** (requires `serve:web` + `backend` running first) |
| Cloudinary templates | `npm run upload:templates` (in `backend/`) | **27 canonical templates/brand assets** uploaded under `bharat-job-tool/templates/` and `bharat-job-tool/brand/`; inventory in `backend/data/cloudinary-templates.json` |

Fixes made to support live providers:
- `backend/src/store.js` `toPlain()` now uses `doc.toObject()` for Mongoose documents (object spread dropped schema paths such as `jobId`, breaking every job-based test).
- `backend/tests/e2e.test.js` `test.after()` calls `store.close()` so `node --test` exits cleanly with an open MongoDB connection.
- `docs/serve.js` and `docs/ui-e2e-all.js` now derive paths from `__dirname` and auto-detect system Chrome.

Generated test artifacts: 206 legacy local files in `backend/data/uploads/`, 249 legacy job records in `backend/data/jobs.json` (both gitignored), 86 live job documents in MongoDB, and `docs/fail-*.png` screenshots from earlier failed UI runs.

**Git state:** `git init` + initial commit `f97d5e6` on `master` (70 files). `.env` files and generated data are ignored. **No remote configured**, so nothing has been pushed.

---

## 11. Known issues, gotchas & technical debt

**Priority — fix before exposing publicly:**

1. **`action.endpoint` in `backend/src/catalog.js` is stale for 21 of 26 tools.** The API is `POST /api/tools/:id` keyed on the catalog `id`, and `mobile/src/services/api.ts` correctly calls `/api/tools/${toolId}`. Only `add-name-date`, `image-to-pdf`, `pdf-editor`, `compress-pdf`, `remove-background` match. Examples: `photo-signature-joiner` declares `/api/tools/join-photo-signature`, all 6 govt tools declare `/api/tools/govt-resizer`, `age-calculator` declares `/api/tools/age`. Anyone calling `action.endpoint` directly gets 404. Fix by setting `endpoint: '/api/tools/' + id` (or removing the field) and regenerating `mobile/src/data/catalog.ts`.

2. **`mobile/src/data/catalog.ts` is a manual auto-generated snapshot** of `backend/src/catalog.js`. There is no regeneration script in `package.json`. If the backend catalog changes, this fallback drifts and offline launches show stale tools/fields/templates.

**Functional approximations / limitations (documented as intentional in `docs/TEST_REPORT.md`):**

3. `pdf.js` uses `pdf-lib` standard Helvetica fonts and strips all non-ASCII characters via `ascii()` — Hindi/Devanagari or unicode text in resumes, bio data, ID cards, and PDF editor annotations is dropped. `editPdf` only modifies the first page. `compressPdf` rasterizes pages (loss of selectable text).
4. `image.js` `removeBackground` is a brightness/chroma heuristic for white backgrounds, not AI segmentation; `convert(..., 'HEIC')` returns PNG because `sharp` cannot encode HEIC.
5. `poster-editor`: the UI hints "Tap layer to select • Drag to position" but drag, layer editing, undo/redo, and "Add Photo" layer image data are not implemented (buttons only add fixed layers); backend `image.poster` ignores `image` layers without `data`.
6. Several UI controls are collected but ignored by the backend processors: `ResumeScreen` photo, `BiodataScreen` `profilePhoto`/`fullPhoto`, `PassportScreen` `size` chip (always 413×531 2×4 sheet), `format` chip on `image-resizer`/`mb-to-kb` (always JPG), `pdf-editor` shapes/signatures (UI supports text annotations only).
7. `config.js` parses `RATE_LIMIT_*` and `DEV_FALLBACK`, but no rate-limiting middleware exists and `DEV_FALLBACK` is never read. `store.js` local-JSON mode caps history at 2,000 records.
8. No authentication/authorization anywhere; `/api/history` exposes all job metadata and output URLs are public. Add auth and/or signed/expiring URLs before public exposure.
9. Documentation prose in `README.md`, `DEPLOY.md`, and `docs/TEST_REPORT.md` still mentions the old `tool app` path (scripts have been fixed).

---

## 12. How to add a new tool

1. Add the definition (id, title, category, `fields`, `action`, optional `screen`/`preset`) to `backend/src/catalog.js`.
2. Add a `case` to `backend/src/services/processors.js` returning `{ outputs, result }`, using helpers from `services/image.js` or `services/pdf.js` as needed.
3. Add a test in `backend/tests/e2e.test.js` and a case in `docs/ui-e2e-all.js` (for generic tools, no new screen is needed).
4. Regenerate `mobile/src/data/catalog.ts` from the backend catalog so the offline fallback stays in sync.
5. If a bespoke UI is needed, add the screen under `mobile/src/screens/`, register it in `mobile/src/navigation/AppNavigator.tsx`, and map the tool ID in `mobile/src/navigation/routes.ts`.

---

## 13. Handover checklist for the next maintainer

- [x] Connect MongoDB Atlas + Cloudinary and validate all 21 backend + 26 UI tests.
- [x] Upload 27 canonical templates/brand assets to Cloudinary (`backend/scripts/upload-templates.js`).
- [x] Fix hardcoded paths in `docs/serve.js` and `docs/ui-e2e-all.js`; initialise local git repo.
- [ ] Fix `action.endpoint` in `backend/src/catalog.js` and regenerate `mobile/src/data/catalog.ts` (add a small script for this).
- [ ] Push the local git repo to a remote (GitHub/GitLab) so Vercel/EAS can build from source.
- [ ] Deploy `backend/` to Vercel with the env vars from `backend/.env` (use Vercel Pro if the app is commercial) and verify `/api/health`.
- [ ] Set `EXPO_PUBLIC_API_BASE_URL=https://<your-vercel-domain>` in `mobile/.env`, run `npm run build:aab`, and upload the AAB to Google Play Console (requires $25 developer account + signing key).
- [ ] Wire up rate limiting (env vars already exist) and protect `/api/history` + output URLs before going public.
- [ ] Address non-ASCII PDF text if Hindi/regional-language documents are required.
- [ ] Remove leftover `docs/fail-*.png`, `backend/data/uploads/`, and `backend/data/jobs.json` test artifacts from any source/archive handoff (they are gitignored).
