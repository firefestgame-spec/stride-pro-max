# Instagram DM outreach — setup

Multi-account cold-DM sender for `@stridepromax` (kit/club outreach). Uses
`instagrapi` with saved sessions, per-account daily caps, spin-text and
replies export.

> Not tested on this PC yet — Python is not installed here. Test with
> `--dry-run` first on your machine.

## 1. Install Python
Windows: <https://www.python.org/downloads/> → tick **Add python.exe to PATH**.
Check:
```powershell
python --version
```

## 2. Install dependencies
```powershell
cd outreach\instagram
python -m pip install -r requirements.txt
```

## 3. Create config + targets
```powershell
copy accounts.example.json accounts.json
copy targets.example.csv targets.csv
```
- `accounts.json` — Instagram usernames/passwords + optional proxy per account.
  Use **dedicated/aged accounts**, not your main brand account.
- `targets.csv` — `username,category,city,note` rows (clubs, gyms, schools,
  academies, events). Keep it relevant, one DM per account.

## 4. Dry run (no messages sent)
```powershell
python dm_sender.py send --dry-run
```

## 5. Send (small batches)
```powershell
python dm_sender.py send --max 10
python dm_sender.py stats
python dm_sender.py replies
```

State is saved in `outreach/instagram/data/` (`state.json`, `sent.csv`,
`replies.csv`); sessions in `sessions/`; logs in `logs/dm.log`.

## Rules that keep accounts alive
- Start with **5–10 DMs/day per account**, warm up slowly.
- Random 60–180 s delay between DMs (script already does this).
- Never send the same text to everyone — the spin syntax `{Hi|Hey|Salam}` helps.
- Reply to interested accounts from the **main** account, not the sender.
- Stop an account immediately on `ActionBlock` / `ChallengeRequired` (script
  parks it automatically).
- Instagram can still ban accounts for automation — use at your own risk.

## Message template (short, no links in first DM)
```
{Salam|Hi} {name} — Stride Pro Max here (Sialkot factory). We make custom
football kits, training tees and tracksuits for clubs, gyms and schools.
{20+ kits = 30% off|Bulk pricing from 20 pieces}. Want the catalogue + a
free mock-up of your crest on a kit?
```
