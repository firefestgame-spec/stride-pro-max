# Go live — Stride Pro Max (`stridepromax.com`)

Follow in order. Total time ~30–45 min (domain DNS can take longer).

## 0. Before you start
- [ ] `node build/assemble.js` + `node build/check.js` pass (20,000 lines, 28 products)
- [ ] Test order placed locally, dashboard shows it, notification received
- [ ] `data/orders.json`, `data/inquiries.json`, `data/subscribers.json` are `[]` and `data/orders.log` is empty (clean test data)
- [ ] Strong admin token generated:
  ```powershell
  node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
  ```

## 1. Domain
1. Buy `stridepromax.com` at Namecheap / Cloudflare / Porkbun (~$8–12/yr).
2. Keep the DNS panel open — you will add Render records in step 3.
3. Optional: add the same domain to Instagram bio once HTTPS works.

## 2. Push the code to GitHub
```powershell
git add -A
git commit -m "Design refresh, order notifications, security hardening, deploy docs"
git branch -M main
git remote add origin https://github.com/<you>/stride-pro-max.git
git push -u origin main
```

## 3. Deploy on Render
1. <https://render.com> → **New → Blueprint** → connect the GitHub repo.
2. Render reads `render.yaml` and asks for the env vars marked `sync: false`:
   - **`ADMIN_TOKEN`** — paste the strong token from step 0 (required; the
     server refuses to start in production without it).
   - `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` — recommended (see
     `NOTIFICATIONS.md`), phone push even when the dashboard is closed.
   - Optional: `CALLMEBOT_PHONE`, `CALLMEBOT_APIKEY`, `DISCORD_WEBHOOK_URL`,
     `NOTIFY_WEBHOOK_URL`.
3. Deploy. Health check: `/api/ping` should return `{"ok":true}`.
4. **Custom domain** → Render service → Settings → Custom Domains:
   - add `stridepromax.com` and `www.stridepromax.com`
   - copy the exact DNS values Render shows into your registrar
     (apex `A`/ALIAS + `www` CNAME). HTTPS certificate is automatic.
5. Wait for DNS + certificate, then open `https://stridepromax.com`.

## 4. Important: order storage on Render free
Render's free plan has **ephemeral disk** — `data/orders.json` resets on every
deploy/restart. For a real shop:
1. Upgrade the service to **Starter** (~$7/mo).
2. Add a **Disk**: name `stride-data`, mount path `/var/data`, 1 GB.
3. Add env var `DATA_DIR=/var/data`.
4. Redeploy.

(Also export CSV from `/admin` regularly as a backup.)

## 5. After deploy — smoke test
- [ ] `https://stridepromax.com` loads, images and fonts fine on phone
- [ ] Place a real test order (small qty) → confirmation + order ID
- [ ] Quote form + newsletter submit → appear in `/admin` → Inbox tab
- [ ] `/admin` → token → order visible, status change works, inbox shows quote/subscribers
- [ ] Telegram/WhatsApp notification received (orders and quote requests)
- [ ] `https://stridepromax.com/api/track?id=SPM-...` returns the order
- [ ] Wrong admin token → `401` (and default token no longer works)
- [ ] Clear the test order from `data/orders.json` / admin CSV (and any test quote/subscriber)

## 6. Payment safety (already built in)
- Checkout collects **only** name, phone, country, city, address, notes —
  no card fields, no CVV, no OTP/PIN.
- Nothing is charged on the site. Payment is arranged after proof approval via
  bank transfer / Wise / PayPal / EasyPaisa / JazzCash / COD.
- If you later add online card payment, use a gateway's **hosted checkout**
  (Stripe / Safepay / JazzCash / Easypaisa). Never store card data yourself.

## 7. Keep it healthy
- Rotate `ADMIN_TOKEN` if it ever leaks; keep `/admin` out of public links.
- Watch Render logs for `[notify]` errors.
- Export orders CSV weekly; keep a copy of `orders.json`.
- Rebuild the site after any `build/` change: `node build/assemble.js`.
