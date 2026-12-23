# Deployment guide

## 1. MongoDB Atlas (free M0)

1. Create a cluster → **Free (M0)**, region closest to your users, name it anything.
2. Database Access → add a user (password auth, role **Read and write to any database**).
3. Network Access → add `0.0.0.0/0` for Vercel serverless (or lock down later to Vercel's egress ranges).
4. Connect → drivers → copy the `mongodb+srv://...` URI.

## 2. Cloudinary (free)

1. Sign up; from the dashboard copy **Cloud name**, **API Key**, **API Secret**.
2. No upload preset is needed — the backend signs uploads server-side with the secret.

## 3. Vercel backend

```bash
cd "F:\Company-Nitecore\tool app\backend"
npm install
npx vercel          # link/create project, framework: Other
npx vercel --prod
```

Set these **Environment Variables** in the Vercel project (Production + Preview):

```
NODE_ENV=production
PUBLIC_BASE_URL=https://api.yourdomain.com
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/?retryWrites=true&w=majority
MONGODB_DB=bharat_job_tool
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=bharat-job-tool
MAX_UPLOAD_MB=10
```

`vercel.json` routes all paths to `api/index.js` with a 300 s timeout. Check `https://api.yourdomain.com/api/health` — it should report `storage: cloudinary`, `database: mongodb`, `tools: 26`.

### Custom domain

Project → **Settings → Domains** → enter `api.yourdomain.com` → copy the DNS record Vercel gives you and add it at your registrar (or Cloudflare). Wait for **Valid Configuration**. Vercel provisions the TLS certificate automatically.

If you also want the bare domain for a marketing site, add `yourdomain.com` and `www.yourdomain.com` to a separate Vercel project; keep `api.` on this backend project.

## 4. Mobile app

```bash
cd "F:\Company-Nitecore\tool app\mobile"
# .env  ->  EXPO_PUBLIC_API_BASE_URL=https://api.yourdomain.com
npx expo start -c
npm run typecheck
npm run export:web
```

Install EAS CLI once: `npm i -g eas-cli`, then `eas login`.

### Internal test APK

```bash
eas build --platform android --profile preview
```

### Play Store AAB

1. `eas credentials` → let EAS generate and store the Android upload key (keep a backup).
2. `npm run build:aab` (uses `mobile/eas.json` `production` → `app-bundle`).
3. Download the `.aab`, upload to Google Play Console → **Create new release**.
4. Complete store listing: app name "Bharat Job Result Tool", short/long description, screenshots (you can reuse the reference screenshots you own), privacy policy URL, content rating questionnaire, and declare the INTERNET / READ_MEDIA_IMAGES permissions.
5. A Google Play Developer account ($25 one-time) is required.

## 5. Operational notes

- **Atlas free cluster pauses after 30 days of no connections.** If users report a cold start, resume the cluster in Atlas or call the Atlas `resume` API from a scheduled ping.
- **Cloudinary free = 25 credits/month.** Monitor usage in the dashboard; storing PDF outputs as `raw` counts toward the 25 GB.
- **Vercel Hobby is non-commercial.** Switch to Pro before monetising or running ads.
- `GET /api/history` returns all job metadata; protect it with auth before exposing the API publicly at scale.
- Generated files have public URLs. Add signed URLs or expiry if you need private documents.
