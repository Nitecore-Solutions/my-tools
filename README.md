# Nitecore Studio

A 26-tool mobile app by **Nitecore Solutions** for photo, signature, PDF and document tasks — Expo/React Native mobile client plus a Node/Express API designed for Vercel with MongoDB Atlas and Cloudinary.

> Tagline: **Photo, Signature & Document Tools** · Android package `com.nitecore.studio` · Google Play name `Nitecore Studio`

## Layout

```
tool-app/
├─ mobile/      Expo SDK 57 · React Native 0.86 · TypeScript · React Navigation 7
├─ backend/     Express 4 · Mongoose · Cloudinary · sharp · pdf-lib · Vercel handler
├─ play-store/  App icon (512/1024), feature graphic (1024×500), store listing kit
├─ docs/        Test report, browser E2E runner, static server, screenshots
├─ README.md    This file
├─ DEPLOY.md    Atlas / Cloudinary / Vercel / custom domain / Play Store steps
└─ handover.md  Full technical handover
```

## Run locally

Terminal 1 — API:
```bash
cd "F:\Company-Nitecore\tool-app\backend"
npm install
npm start                 # http://localhost:4000/api/health
```

Terminal 2 — app with a clean cache:
```bash
cd "F:\Company-Nitecore\tool-app\mobile"
npm install
npx expo start -c
```
Scan the QR with Expo Go, press `a` for Android emulator, or `w` for web. For a physical device set `EXPO_PUBLIC_API_BASE_URL` in `mobile/.env` to your PC's LAN IP (e.g. `http://192.168.1.10:4000`) and restart with `-c`.

With no `.env` in `backend/`, files go to `backend/data/uploads/` and jobs to `backend/data/jobs.json` — the whole app works offline. Add Atlas/Cloudinary values to switch to the real services with no code changes.

## Tests & maintenance

```bash
npm run typecheck       # mobile TypeScript
npm run export:web      # production web bundle
npm run sync:catalog    # regenerate mobile offline catalog from backend/src/catalog.js
npm run upload:templates # upload canonical templates/brand assets to Cloudinary
npm run test:backend    # 21 API tests, all 26 tools
npm run serve:web       # serve mobile/dist on :8081
npm run test:ui         # 26/26 tools through headless Chrome (requires serve:web + backend)
```

See [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for the full results and [handover.md](handover.md) for architecture, API and deployment details.

## Infrastructure notes

- **MongoDB Atlas free (M0 / 512 MB):** stores only job metadata (images/PDFs live in Cloudinary). Shared vCPU/RAM (~100 ops/s, 500 connections, 10 GB transfer/week); auto-pauses after 30 days with no connections. Add your current public IP (or `0.0.0.0/0`) to **Network Access** or SRV connections will be rejected with a TLS alert. Node's DNS resolver on some Windows/VPN setups points at `127.0.0.1` and refuses SRV queries; `backend/src/store.js` automatically retries Atlas via public DNS in that case.
- **Cloudinary free (25 credits/month):** ~25 GB storage/bandwidth or 25,000 transformations; PDFs uploaded as `resource_type: raw` count against storage. Templates and brand assets live under `nitecore-studio/`.
- **Vercel backend:** Hobby is free for personal/non-commercial use (60 s function limit); commercial use or ads require **Pro ($20/month)**, which also enables the 300 s `maxDuration` in `backend/vercel.json`. Serverless has an ephemeral filesystem — all outputs are written to Cloudinary.
- **Custom domain:** Vercel Project → Settings → Domains → add `api.yourdomain.com`, set the DNS record, then set `EXPO_PUBLIC_API_BASE_URL=https://api.yourdomain.com` in `mobile/.env` and rebuild the app.
- **Play Store:** build the signed AAB with `npm run build:aab` in `mobile/`, upload to Google Play Console. Requires a $25 developer account and your own signing key. Store artwork and listing copy are ready in `play-store/`.

## Where the UI comes from

The app's design tokens (indigo `#4F46E5`, yellow `#FACC15`, pale page background `#F4F6FB`, pill chips, dashed upload zones) and the `Nitecore Studio` monogram logo in `mobile/assets/tools/` and `play-store/` are vector artwork generated for this brand. The full tool list, categories, quick filters, forms, templates, lesson list and requirement chips are generated from `backend/src/catalog.js`, which the mobile app fetches at startup (with a bundled offline fallback kept in sync via `npm run sync:catalog`).
