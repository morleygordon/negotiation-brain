# Negotiation Brain

Negotiation Brain is a private, single-user AI negotiation command center built with React, Vite, Tailwind, Framer Motion, and Recharts. It stores personal negotiation data in browser `localStorage` and can use Anthropic Claude either:

- locally in the browser with a user-entered API key
- or on Vercel through a secure serverless proxy using `ANTHROPIC_API_KEY`

## Local Development

```bash
npm install
npm run dev
```

Open the app at the local URL Vite prints, then add an Anthropic API key from the header if you want live AI responses during local development.

## Quality Checks

```bash
npm run check
```

## GitHub Setup

If you want to publish this repository manually:

```bash
git init -b main
git add .
git commit -m "Initial Negotiation Brain app"
```

Then create a GitHub repository in the browser and connect it:

```bash
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

## Vercel Deployment

1. Import the GitHub repository into Vercel.
2. Add this environment variable in Vercel project settings:

```bash
ANTHROPIC_API_KEY=your_real_key
```

3. Deploy.

The app will use the serverless route at `/api/claude` in production, so the Anthropic key does not need to live in the browser.

## iPhone / Web App Notes

- The app works as a hosted web app on iPhone once deployed.
- **PWA:** production builds register a service worker (via `vite-plugin-pwa`) so static assets cache offline after the first load. `/api/*` and `api.anthropic.com` are always network-only and never cached by the worker. If `vite build` ever errors inside Workbox’s Terser step on a bleeding-edge Node release, this project sets Workbox to a non-Terser bundle path (`workbox.mode: 'development'` in `vite.config.js`); the app bundle is still a normal production Vite build.
- **Add to Home Screen (Safari):** open the deployed site, tap Share, then **Add to Home Screen**. Icons are rasterized from `public/favicon.svg` into `pwa-192.png`, `pwa-512.png`, and `apple-touch-icon.png` (letterboxed on `#0b0a12`). After changing the favicon, run **`npm run generate-pwa-icons`** and commit the updated PNGs.
- Data is still stored in that device's browser `localStorage`, so laptop and phone data do not sync.
- If you want cross-device sync later, the next step is adding a backend or hosted database.
