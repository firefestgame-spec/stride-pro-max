# Order Notifications — Stride Pro Max

Har naye order par 3 tarah se pata chalta hai:

## 1. Dashboard alerts (abhi active — koi setup nahi chahiye)
1. Server chalao: `server\start.bat` (ya `node server/server.js`)
2. Kholo: `http://localhost:3000/admin` aur admin token daalo
3. Header mein **🔔 Enable alerts** par click karo → browser "Allow notifications" maange to **Allow** karo

Ab jab bhi order aayega (page open ho to):
- **Chime sound** bajegi (2 baar)
- **Popup toast** bottom-right mein order details ke saath
- **Desktop notification** (Windows/Chrome notification) — click karne par us order card par scroll
- **Tab title** blink karega: `🔔 NEW ORDER`
- Dashboard har **8 second** mein khud refresh hota hai (Refresh dabane ki zaroorat nahi)

> Note: Sound/desktop alert ke liye admin page browser mein khula rehna chahiye (tab background mein bhi chalega, lekin browser background tabs ko throttle kar sakta hai — is liye phone push neeche wala setup best hai).

## 2. Phone par instant push (page band ho to bhi) — ntfy (free, no account, fastest)
1. `start-public.bat` chalane par ek topic ban jata hai aur screen par link dikhta hai, e.g. `https://ntfy.sh/spm-orders-xxxxxxxxxxxx`.
2. Wohi link phone browser mein kholo → **Subscribe** dabao, ya **ntfy** app (Play Store / App Store) install karke wohi topic subscribe karo.
3. Bas — har naya order/quote us phone par notification ban kar aayega. Koi signup, email, card ya OTP nahi.

Manual setup ke liye server env:
```powershell
$env:NTFY_TOPIC="spm-orders-yourrandomtopic"
node server/server.js
```
Topic sirf aap ko pata hona chahiye (random rakho) — jo bhi topic subscribe karega usay alerts milenge.

## 3. Phone par instant push — Telegram (free, 2 minute)
1. Telegram mein **@BotFather** ko message karo → `/newbot` → naam do → **bot token** copy karo
2. Apne naye bot ko koi bhi message bhejo (e.g. `hi`)
3. Browser mein kholo: `https://api.telegram.org/bot<TOKEN>/getUpdates` → `"chat":{"id":123456789}` mein **chat id** copy karo
4. Server in environment variables ke saath chalao (ya Render → Environment mein add karo):

PowerShell:
```powershell
$env:TELEGRAM_BOT_TOKEN="123456:ABC..."
$env:TELEGRAM_CHAT_ID="123456789"
node server/server.js
```

`start-telegram.bat` (project root mein) mein token/chat id bhar ke double-click bhi kar sakte ho.

## 4. WhatsApp par instant message (optional) — CallMeBot (free)
1. Apna WhatsApp kholo, is number ko save karo: **+34 644 51 95 23**
2. Is number par WhatsApp message bhejo: `I allow callmebot to send me messages`
3. Reply mein **apikey** aayega
4. Env set karo:

```powershell
$env:CALLMEBOT_PHONE="+923001234567"
$env:CALLMEBOT_APIKEY="123456"
node server/server.js
```

## Other channels
| Channel | Env variables |
|---|---|
| ntfy (phone push, no account) | `NTFY_TOPIC` — subscribe at `https://ntfy.sh/<topic>` |
| Discord | `DISCORD_WEBHOOK_URL` (channel → Integrations → Webhooks) |
| Custom webhook (Zapier/Make/own app) | `NOTIFY_WEBHOOK_URL` — order JSON POST hota hai `{event:"order.created", text, order}` |
| Telegram | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` |
| WhatsApp (CallMeBot) | `CALLMEBOT_PHONE`, `CALLMEBOT_APIKEY` |

Sab channels ek saath bhi laga sakte ho. Server start hote hi console mein dikhega: `Notify : telegram, whatsapp` etc.

## Test karo (bina asli order ke)
Dashboard login karke browser console mein:
```js
fetch('/api/notify-test', {method:'POST', headers:{'X-Admin-Token':'YOUR_ADMIN_TOKEN'}}).then(r=>r.json()).then(console.log)
```
Ya curl:
```
curl -X POST http://localhost:3000/api/notify-test -H "X-Admin-Token: YOUR_ADMIN_TOKEN"
```

## Live (Render) par
Render dashboard → your service → **Environment** → ye variables add karo → auto redeploy:
- `ADMIN_TOKEN` (strong secret)
- `NTFY_TOPIC` (free phone push — recommended, no account)
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (optional)
- chaho to `CALLMEBOT_PHONE`, `CALLMEBOT_APIKEY` / `DISCORD_WEBHOOK_URL`

Phir `https://your-site.onrender.com/admin` khol ke **🔔 Enable alerts** on kar lo.
