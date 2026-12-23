# Bharat Job Result Tool

A working replica of the 60-screen screenshot walkthrough: **26 tools**, an Expo/React Native mobile client, and a Node/Express API designed for Vercel with MongoDB Atlas and Cloudinary.

> This project lives in `F:\Company-Nitecore\tool app`. The existing `Meet-app` (PagalPagal) was **not modified**.

## Layout

```
tool app/
├─ mobile/    Expo SDK 57 · React Native 0.86 · TypeScript · React Navigation 7
├─ backend/   Express 4 · Mongoose · Cloudinary · sharp · pdf-lib · Vercel handler
├─ docs/      Test report, browser E2E runner, static server, screenshots
├─ README.md  This file
└─ DEPLOY.md  Atlas / Cloudinary / Vercel / custom domain / Play Store steps
```

## Run locally

Terminal 1 — API:
```bash
cd "F:\Company-Nitecore\tool app\backend"
npm install
npm start                 # http://localhost:4000/api/health
```

Terminal 2 — app with a clean cache:
```bash
cd "F:\Company-Nitecore\tool app\mobile"
npm install
npx expo start -c
```
Scan the QR with Expo Go, press `a` for Android emulator, or `w` for web. For a physical device set `EXPO_PUBLIC_API_BASE_URL` in `mobile/.env` to your PC's LAN IP (e.g. `http://192.168.1.10:4000`) and restart with `-c`.

With no `.env` in `backend/`, files go to `backend/data/uploads/` and jobs to `backend/data/jobs.json` — the whole app works offline. Add Atlas/Cloudinary values to switch to the real services with no code changes.

## Tests

```bash
npm run typecheck       # mobile TypeScript
npm run export:web      # production web bundle
npm run test:backend    # 21 API tests, all 26 tools
npm run serve:web       # serve mobile/dist on :8081 (background)
npm run test:ui         # 26/26 tools through headless Chrome
```

See [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for the full results.

## Answers to your infrastructure questions

**MongoDB Atlas free (M0 / 512 MB) — no freezes?** Yes for normal use, with caveats: it is shared vCPU/RAM (roughly 100 ops/s, 500 connections, 10 GB transfer/week) and Atlas **auto-pauses the cluster after 30 days with no connections** (email warning 7 days earlier) — you resume it manually or via the Atlas API, which adds a short cold start. This app stores only job metadata in Mongo (images/PDFs live in Cloudinary), so 512 MB is ample. There are no replicas/continuous backups on the free tier.

**Cloudinary free (25 GB)?** Yes — 25 monthly credits cover about 25 GB storage, 25 GB bandwidth or 25,000 transformations. PDF templates and images fit comfortably; PDFs uploaded as `resource_type: raw` count against storage.

**Vercel backend?** Yes. Hobby is free for personal/non-commercial use: 300 s max function duration, 100 GB transfer, 1M invocations, 4 h active CPU, and custom domains are supported. If the Play Store app is a commercial product, Vercel's terms require a **Pro plan ($20/month)**. Serverless has an ephemeral filesystem — this app is safe because every output is written to Cloudinary.

**Change the Vercel domain to my purchased domain?** Yes — Project → Settings → Domains → add `api.yourdomain.com`, set the DNS record Vercel shows (A or CNAME), SSL is issued automatically. Then set `EXPO_PUBLIC_API_BASE_URL=https://api.yourdomain.com` in `mobile/.env` and rebuild/redeploy the app.

**Play Store?** Build the signed AAB with EAS (`npm run build:aab` in `mobile/`), upload it in Google Play Console. A Google Play Developer account ($25 one-time) and your own signing key are required — publishing cannot be done from this workspace without your credentials.

## Where the UI comes from

The logo and the four above-the-fold card illustrations were cropped directly from your screenshots into `mobile/assets/tools/`. Design tokens (indigo `#4F46E5`, green `#22C55E`, red `#DC2626`, pale page background `#F4F6FB`, pill chips, dashed upload zones) match the reference. The full tool list, categories, Hindi chips, forms, templates, lesson list and requirement chips are generated from `backend/src/catalog.js`, which the mobile app fetches at startup (with a bundled offline fallback).
