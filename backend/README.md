# Nitecore Studio — Backend

Express API that powers all 26 tools in the Nitecore Studio mobile app. Runs on Vercel as a serverless
function (`api/index.js`) and locally as a plain Node server (`src/index.js`).

## Stack

- Node 20+ / Express 4
- MongoDB Atlas (Mongoose) — optional; falls back to `data/jobs.json` when `MONGODB_URI` is empty
- Cloudinary — optional; falls back to `data/uploads/` when credentials are empty
- `sharp` for image processing, `pdf-lib` for PDF composition, `pdf-to-img` for PDF → image

## Run locally

```bash
npm install
npm start          # http://localhost:4000/api/health
npm test           # 21 end-to-end tests over all 26 tools
npm run sync:catalog     # regenerate mobile/src/data/catalog.ts
npm run upload:templates # upload canonical templates/brand assets to Cloudinary
npm run generate:brand   # regenerate logo + Play Store artwork
```

With no `.env`, storage and the database use local fallbacks, so the API is fully
functional offline. Copy `.env.example` to `.env` and fill in Atlas/Cloudinary values
to switch to the real services — no code changes needed.

If Atlas SRV lookup fails with `querySrv ECONNREFUSED` (Node's DNS pointed at `127.0.0.1`),
`src/store.js` automatically retries with public DNS. A TLS `internal error` after SRV resolves
means your current IP is not on the Atlas **Network Access** allowlist.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Status, storage provider, database mode, tool count |
| GET | `/api/tools` | Tool catalogue, categories, quick filters (`?category=&q=&tag=`) |
| GET | `/api/tools/:id` | Single tool definition |
| GET | `/api/catalog/extras` | Typing lessons, ID-card/biodata templates, icons, resume designs |
| POST | `/api/tools/:id` | Run a tool (multipart form-data) → `{ jobId, outputs[], result }` |
| GET | `/api/jobs/:jobId` | Job metadata |
| GET | `/api/history?limit=` | Recent jobs |
| GET | `/files/:name` | Locally generated files (dev fallback only) |

## Adding a tool

1. Add its definition to `src/catalog.js` (the mobile home grid/form is generated from it).
2. Add a `case` in `src/services/processors.js` returning `{ outputs, result }`.
3. Run `npm run sync:catalog` to update the mobile offline fallback.
4. Add a test in `tests/e2e.test.js`.

## Deployment

`vercel.json` routes every path to the single serverless handler and allows a 300 s
timeout (Vercel Pro). Set the environment variables from `.env.example` in the Vercel project,
deploy with `vercel --prod`, then add your purchased domain under
**Project → Settings → Domains**.
