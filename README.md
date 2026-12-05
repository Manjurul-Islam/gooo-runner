# Gooo Runner

Running club calendar, run pages and kit shop. Zero-dependency Node + SQLite (`node:sqlite`, Node 22.13+).

- Local: `npm start` → http://127.0.0.1:8866
- Production: https://gooo-runner.vercel.app (`npx vercel deploy --prod --yes`). Static files are served from `public/`; `/api/*` runs `api/index.js`, which wraps `server/server.js`. On Vercel the database lives in `/tmp`, so signups and orders reset when the function restarts.

## Notes
- `public/js/boot.js` is inlined into every page `<head>`. After editing it, re-inline it and update the `sha256-…` hash in `script-src` (both `vercel.json` and `server/server.js`).
- Bump `?v=` on css/js links after changes (those files are cached for a year).
- SEO: per-page meta, canonical, Open Graph (`public/og.jpg`), JSON-LD, `sitemap.xml`, `robots.txt`. Run and product pages set their own title, description, canonical and JSON-LD in script.
- Photos are served as WebP; JPEG originals stay in `public/img`.
