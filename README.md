# Stride Pro Max — Custom Sportswear Website + Order Dashboard

Zero-dependency Node.js website for **Stride Pro Max** (Sialkot, Punjab, Pakistan · Saudi Arabia unit · ships worldwide).

- **Repo:** https://github.com/firefestgame-spec/stride-pro-max
- **Static preview (GitHub Pages):** https://firefestgame-spec.github.io/stride-pro-max/ — catalog, cart, tracking UI and WhatsApp/email fallbacks work. Order API, admin inbox and push alerts need the Node server (see `DEPLOY.md`).

## What is in this project

| Path | Purpose |
| --- | --- |
| `site/index.html` | Main website (exactly 20,000 lines, 32 real-photo products (incl. 380 GSM hoodies), PKR/USD/SAR currency, cart, bulk discounts, wishlist, lookbook, tracking, command palette). Built from `build/` — do not edit by hand. |
| `site/links.html` | Instagram link-in-bio page (`@stridepromax`), all links working. |
| `site/bio.html` | Bio page with tap-to-open profile view and girls & women categories. |
| `site/admin.html` | Live order dashboard (token protected). |
| `server/server.js` | Order server + static file server + JSON API (`/api/order`, `/api/quote`, `/api/subscribe`, `/api/track`, `/api/orders`, `/api/status`, `/api/inquiries`, `/api/inquiry-status`, `/api/ping`). |
| `data/orders.json` | Saved orders (starts as `[]`). |
| `data/inquiries.json` | Quote requests from the website contact form (starts as `[]`). |
| `data/subscribers.json` | Newsletter subscribers (starts as `[]`). |
| `build/assemble.js` | Website builder. Brand details live in `SITE` at the top. |
| `outreach/tradewheel-dec15-16-quotations.md` | Ready TradeWheel outreach scripts. |
| `NOTIFICATIONS.md` | Instant order alerts (dashboard sound/desktop + Telegram/WhatsApp/Discord/webhook). |
| `DEPLOY.md` | Full go-live checklist for `stridepromax.com` (Render, DNS, storage, smoke test). |
| `STRIDE_PRO_MAX_B2B_PLATFORM_REPORT.md` | B2B marketplace research (IncomeOn, Artomall, DirectStock, Zoobe, Aalat, Sufias) + seller signup prep. |
| `render.yaml` | One-click Render.com blueprint (free plan; disk notes inside). |
| `Procfile` | Start command for Railway / Heroku-style hosts. |

## Run locally

```powershell
node server/server.js
# or
npm start
```

- Website: <http://localhost:3000/>
- Instagram links page: <http://localhost:3000/links.html>
- Admin dashboard: <http://localhost:3000/admin>
- Default admin token: `stride-admin-2026` (change with the `ADMIN_TOKEN` environment variable before going live).

On Windows you can also double-click `server/start.bat`.

### Free public URL (no signup, no card)

Double-click **`start-public.bat`** — it:
1. Generates a strong admin token (saved in `temp\admin-token.txt`) and starts the order server on port `3111`.
2. Downloads/starts Cloudflare's free quick tunnel and prints a public `https://....trycloudflare.com` link in the window.

That public link has the full site + order API + `/admin` + alerts. Keep the window open and the PC awake; closing it or restarting gives a new link. For a 24/7 permanent URL with a custom domain, deploy to Render (`DEPLOY.md`).

**Free phone alerts without any account:** `start-public.bat` also creates an ntfy topic and prints `https://ntfy.sh/<topic>`. Open that link on your phone (or subscribe in the free ntfy app) and every order/quote becomes a push notification. See `NOTIFICATIONS.md`.

## Orders — how they reach the business

1. Customer places an order on the site → `POST /api/order` → saved to `data/orders.json`.
2. You open `/admin`, enter the admin token → order appears automatically (dashboard refreshes every 8 s). Shows customer name, phone, address, items, quantity, PKR base total and the amount the customer saw in their currency. You can change status (Confirmed → In production → Shipped → Delivered) and export CSV.
3. New orders trigger a **chime + popup toast + desktop notification** on the dashboard, and optional **Telegram / WhatsApp / Discord / webhook push** to your phone (see `NOTIFICATIONS.md`).
4. Customer receipt has **Send on WhatsApp** (`wa.me/923713957678`) and **Email the order** (`stridepromax@gmail.com`) buttons.
5. Customers can track orders from the site (order ID / `?order=SPM-...`).

## Brand details

Edit `SITE` at the top of `build/assemble.js`:

```js
const SITE = { wa: '923713957678', mail: 'stridepromax@gmail.com', tel: '+92 371 395 7678' };
```

Then rebuild:

```powershell
node build/assemble.js
node build/check.js
```

- WhatsApp / phone: 0371 3957678 → `+92 371 395 7678`
- Email: `stridepromax@gmail.com`
- Instagram: <https://www.instagram.com/stridepromax/>
- Facebook: <https://www.facebook.com/stridepromax>
- Location: Sialkot, Punjab, Pakistan (+ Saudi Arabia unit)

## Publish online (free)

The whole project runs as one Node web service, so the free host must support Node (not static-only), otherwise orders and the admin dashboard will not work.

### Option A — Render.com (recommended, free)

1. Create a free account at <https://render.com> (sign in with GitHub or email).
2. Push this folder to a GitHub repository (or use **New → Blueprint** and paste the repo URL; `render.yaml` is already included).
3. In Render: **New → Web Service** → connect the repo.
   - Runtime: **Node**
   - Build command: `npm install`
   - Start command: `node server/server.js`
   - Plan: **Free**
   - Environment variable: `ADMIN_TOKEN` = your secret admin token (e.g. a long random password).
4. Deploy → you get a free URL like `https://stride-pro-max.onrender.com` (and `/admin`, `/links.html` work there).
5. Free plan sleeps after ~15 minutes of inactivity; the first visit after sleep takes ~30–50 seconds to wake up.

> **Important about order storage:** free Render instances have an ephemeral disk. Orders are saved in `data/orders.json` while the instance is running, but can be lost when the service restarts or redeploys. For a busy live store, upgrade to a paid persistent disk (set `DATA_DIR` to the disk path, e.g. `/var/data`) or switch storage to a free cloud database (Supabase/Neon). The code is ready for `DATA_DIR`.

### Option B — Railway / Koyeb / Fly.io

Use the included `Procfile` (`web: node server/server.js`), set `ADMIN_TOKEN`, and attach a persistent volume to `/data` with `DATA_DIR=/data` if the plan allows it.

### Option C — Your own VPS / cPanel Node hosting

Upload the project, run `node server/server.js` under a process manager, set `PORT`, `ADMIN_TOKEN` and (optionally) `DATA_DIR`, and reverse-proxy the domain to it.

### Static-only hosts (Netlify / Vercel / GitHub Pages / Cloudflare Pages)

These can serve `site/` (`index.html`, `links.html`) for free, but they cannot run `server/server.js` as-is — the order form and admin dashboard need the Node API. Use Render (Option A) for the full system, or point the static site to a separately hosted API later.

## Custom domain (.com)

- Free hosts give a free subdomain such as `stride-pro-max.onrender.com` or `stridepromax.netlify.app`.
- A **free .com does not exist** — `.com` domains are paid (roughly $8–12 / PKR 3,000–4,500 per year at Namecheap, Cloudflare Registrar, GoDaddy, etc.).
- `stridepromax.com` is currently not resolving (not active), so it may still be available to register.
- After buying `stridepromax.com`: in Render → **Settings → Custom Domains → Add** `stridepromax.com`, then at your registrar add the CNAME/A records Render shows. HTTPS is issued automatically.
- Once the domain is live, update the canonical/Open Graph URLs in `build/assemble.js` (`https://stridepromax.com/`) and in `site/links.html`, then rebuild.

## Security before going live

- Set a long random `ADMIN_TOKEN` — production refuses to start without one.
  The old default (`stride-admin-2026`) is public knowledge.
- No card/payment data is collected or stored: checkout asks only for name,
  phone, country, city, address and notes. Never add card fields to this site —
  use a gateway hosted checkout if you add online payments.
- Built-in protections: token comparison in constant time, rate limits on
  orders/tracking/admin APIs, request body caps, path-traversal guard,
  `noindex` admin, and security headers (`nosniff`, frame deny, referrer policy).
- Never commit real orders or tokens to a public repository.
- Full checklist: `DEPLOY.md`.

## Test checklist

- `node build/assemble.js` → 20,000 lines, 32 products.
- `node build/check.js` → card/token checks pass.
- Open `/` → catalog, cart, currency switch (PKR/USD/SAR), place a test order.
- Quote form → toast with `SPM-Q-...` ref; newsletter → subscribed; fallback opens WhatsApp / email if server is offline.
- Open `/admin` → order visible, inbox tab shows quotes + subscribers, change status, track with order ID from the site.
- Reset `data/orders.json`, `data/inquiries.json`, `data/subscribers.json` to `[]` and empty `data/orders.log` after testing.
