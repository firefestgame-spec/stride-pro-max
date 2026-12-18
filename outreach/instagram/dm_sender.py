#!/usr/bin/env python3
"""Stride Pro Max — Instagram cold-DM outreach sender (multi-account rotation).

Commands:
    python dm_sender.py stats
    python dm_sender.py send --dry-run
    python dm_sender.py send [--max N]
    python dm_sender.py replies

Reads:  accounts.json, targets.csv
Writes: data/state.json, data/sent.csv, data/replies.csv, logs/dm.log, sessions/
"""
from __future__ import annotations

import argparse
import csv
import json
import logging
import random
import re
import shutil
import sys
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_CONFIG = BASE_DIR / "accounts.json"
EXAMPLE_CONFIG = BASE_DIR / "accounts.example.json"
DEFAULT_TARGETS = BASE_DIR / "targets.csv"
EXAMPLE_TARGETS = BASE_DIR / "targets.example.csv"
DATA_DIR = BASE_DIR / "data"
STATE_FILE = DATA_DIR / "state.json"
SENT_CSV = DATA_DIR / "sent.csv"
REPLIES_CSV = DATA_DIR / "replies.csv"
SESSIONS_DIR = BASE_DIR / "sessions"
LOG_DIR = BASE_DIR / "logs"
LOG_FILE = LOG_DIR / "dm.log"

SPIN_RE = re.compile(r"\{([^{}|]+(?:\|[^{}|]+)+)\}")
PLACEHOLDER_RE = re.compile(r"\{([a-z_]+)\}")

# instagrapi exception class names that mean "stop this account for a while"
BLOCK_EXC = {
    "ActionBlock",
    "PleaseWaitFewMinutes",
    "RateLimitError",
    "ChallengeRequired",
    "LoginRequired",
    "ClientLoginRequired",
    "TwoFactorRequired",
    "BadPassword",
    "ProxyError",
    "SentryBlock",
    "IPBlacklisted",
}
# target-specific errors: never retry this target
SKIP_EXC = {"UserNotFound", "PrivateAccount", "InvalidTargetUser", "DirectThreadNotFound"}

log = logging.getLogger("dm_sender")


# --------------------------------------------------------------------------- utils
def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def now_iso() -> str:
    return now_utc().isoformat(timespec="seconds")


def setup_logging() -> None:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    log.setLevel(logging.INFO)
    fmt = logging.Formatter("%(asctime)s %(levelname)s %(message)s", "%Y-%m-%d %H:%M:%S")
    fh = logging.FileHandler(LOG_FILE, encoding="utf-8")
    fh.setFormatter(fmt)
    sh = logging.StreamHandler(sys.stdout)
    sh.setFormatter(fmt)
    log.addHandler(fh)
    log.addHandler(sh)


def load_config(path: Path) -> dict:
    if not path.exists():
        if EXAMPLE_CONFIG.exists():
            shutil.copy(EXAMPLE_CONFIG, path)
            sys.exit(f"{path.name} nahi mila — {EXAMPLE_CONFIG.name} se copy bana diya hai. Usme sessionid/proxy bharo.")
        sys.exit(f"Config nahi mila: {path}")
    try:
        cfg = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        sys.exit(f"Config JSON galat hai ({path}): {e}")
    if not cfg.get("accounts"):
        sys.exit("Config mein 'accounts' list khaali hai.")
    return cfg


def load_targets(path: Path) -> list[dict]:
    if not path.exists():
        if EXAMPLE_TARGETS.exists():
            sys.exit(f"{path.name} nahi mila. {EXAMPLE_TARGETS.name} ko targets.csv bana ke usme leads bharo.")
        sys.exit(f"Targets file nahi mili: {path}")
    seen, rows = set(), []
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        required = {"username", "name", "category"}
        if not reader.fieldnames or not required.issubset({c.strip() for c in reader.fieldnames}):
            sys.exit(f"targets.csv mein columns chahiye: username,name,category,city,source,email,website,priority")
        for raw in reader:
            row = {str(k).strip(): (v or "").strip() for k, v in raw.items() if k is not None}
            username = row.get("username", "").lstrip("@").lower()
            if not username or username in seen:
                continue
            seen.add(username)
            row["username"] = username
            rows.append(row)
    return rows


def load_state() -> dict:
    if STATE_FILE.exists():
        try:
            state = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            sys.exit(f"state.json corrupt hai — backup bana ke delete karo: {STATE_FILE}")
    else:
        state = {}
    state.setdefault("sent", {})
    state.setdefault("failed", {})
    state.setdefault("replied", {})
    state.setdefault("accounts", {})
    return state


def save_state(state: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp = STATE_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, indent=2, ensure_ascii=False), encoding="utf-8")
    tmp.replace(STATE_FILE)


def append_csv(path: Path, fieldnames: list[str], row: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    new_file = not path.exists()
    with path.open("a", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        if new_file:
            writer.writeheader()
        writer.writerow({k: row.get(k, "") for k in fieldnames})


def safe_int(value, default: int) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def exc_names(exc: BaseException) -> set[str]:
    return {cls.__name__ for cls in type(exc).__mro__}


def load_instagrapi() -> dict:
    try:
        from instagrapi import Client
        from instagrapi import exceptions as insta_exc
    except ImportError:
        sys.exit("instagrapi install nahi hai. Run: pip install -r requirements.txt")
    return {"Client": Client, "exceptions": insta_exc}


# ---------------------------------------------------------------------- rendering
def personalize(template: str, target: dict) -> str:
    text = SPIN_RE.sub(lambda m: random.choice(m.group(1).split("|")), template)
    name = target.get("name", "").strip()
    first_name = name.split()[0] if name else "there"
    mapping = {
        "first_name": first_name,
        "name": name or target.get("username", ""),
        "club": name or target.get("username", ""),
        "category": (target.get("category") or "your business").replace("_", " "),
        "city": target.get("city", ""),
        "username": target.get("username", ""),
    }
    return PLACEHOLDER_RE.sub(lambda m: mapping.get(m.group(1), m.group(0)), text).strip()


def pick_template(cfg: dict, category: str) -> str:
    msg = cfg.get("message", {})
    by_cat = msg.get("by_category", {}) or {}
    return by_cat.get(category) or msg.get("default") or ""


# ------------------------------------------------------------------- account state
def refresh_account_state(acc: dict, state: dict, today: str) -> dict:
    st = state["accounts"].setdefault(acc["username"], {})
    if st.get("date") != today:
        st["date"] = today
        st["count"] = 0
    rest = st.get("rest_until")
    if rest:
        try:
            if datetime.fromisoformat(rest) <= now_utc():
                st["rest_until"] = None
                st.pop("disabled_reason", None)
        except ValueError:
            st["rest_until"] = None
    return st


def account_remaining(acc: dict, st: dict) -> int:
    if not acc.get("enabled", True):
        return 0
    if st.get("rest_until"):
        return 0
    return max(0, safe_int(acc.get("daily_limit"), 40) - safe_int(st.get("count"), 0))


def rest_account(acc: dict, st: dict, hours: float, reason: str) -> None:
    until = now_utc() + timedelta(hours=hours)
    st["rest_until"] = until.isoformat(timespec="seconds")
    st["disabled_reason"] = reason
    log.warning("%s: REST till %s (%s)", acc["username"], st["rest_until"], reason)


def eligible_targets(targets: list[dict], state: dict) -> list[dict]:
    out = [
        t
        for t in targets
        if t["username"] not in state["sent"]
        and t["username"] not in state["failed"]
        and t["username"] not in state["replied"]
    ]
    out.sort(key=lambda t: (safe_int(t.get("priority"), 9), t["username"]))
    return out


def build_client(acc: dict, insta_mod: dict):
    cl = insta_mod["Client"]()
    cl.delay_range = [1, 3]  # instagrapi built-in delay between API calls
    proxy = (acc.get("proxy") or "").strip()
    if proxy:
        cl.set_proxy(proxy)
    SESSIONS_DIR.mkdir(parents=True, exist_ok=True)
    session_file = SESSIONS_DIR / f"{acc['username']}.json"
    if session_file.exists():
        cl.load_settings(session_file)
    sid = (acc.get("sessionid") or "").strip()
    if not sid or sid.upper().startswith("PASTE_"):
        raise RuntimeError("sessionid missing in accounts.json")
    ok = cl.login_by_sessionid(sid)
    if not ok:
        raise RuntimeError("login_by_sessionid failed (expired sessionid / flagged proxy)")
    cl.dump_settings(session_file)
    return cl


# ------------------------------------------------------------------------- commands
def cmd_stats(args) -> None:
    cfg = load_config(args.config)
    state = load_state()
    today = date.today().isoformat()
    targets = eligible_targets(load_targets(args.targets), state)
    print(f"Targets pending (eligible): {len(targets)}")
    print(f"Total sent: {len(state['sent'])} | Replied: {len(state['replied'])} | Failed: {len(state['failed'])}")
    print("-" * 60)
    for acc in cfg["accounts"]:
        st = refresh_account_state(acc, state, today)
        used = safe_int(st.get("count"), 0)
        lim = safe_int(acc.get("daily_limit"), 40)
        rest = st.get("rest_until") or "-"
        enabled = acc.get("enabled", True)
        print(f"{acc['username']:<24} used {used:>3}/{lim:<3} enabled={str(enabled):<5} rest_until={rest} {st.get('disabled_reason', '')}")


def cmd_send(args) -> None:
    cfg = load_config(args.config)
    state = load_state()
    today = date.today().isoformat()
    settings = cfg.get("settings", {})
    min_delay = float(settings.get("min_delay_sec", 70))
    max_delay = float(settings.get("max_delay_sec", 160))
    pause_every = safe_int(settings.get("long_pause_every", 8), 8)
    pause_min = float(settings.get("long_pause_min_sec", 300))
    pause_max = float(settings.get("long_pause_max_sec", 540))
    cooldown_h = float(settings.get("cooldown_hours_on_block", 24))

    targets = eligible_targets(load_targets(args.targets), state)
    if not targets:
        print("Koi eligible target nahi bacha (sab sent/replied/failed hain).")
        return

    accounts = [a for a in cfg["accounts"] if a.get("enabled", True)]

    # ---------------- dry run: preview only, no login, no state change
    if args.dry_run:
        print(f"DRY RUN — {len(targets)} eligible targets. Pehle {min(args.max or 10, 15)} messages:")
        acc_i = 0
        for i, t in enumerate(targets[: args.max or 10]):
            acc = accounts[acc_i % len(accounts)] if accounts else {"username": "?"}
            acc_i += 1
            text = personalize(pick_template(cfg, t.get("category", "")), t)
            print(f"\n[{i + 1}] -> @{t['username']} ({t.get('category')}, {t.get('city', '?')}) via {acc['username']}")
            print(f"    {text}")
        return

    insta_mod = load_instagrapi()
    active: list[tuple[dict, object]] = []
    for acc in accounts:
        st = refresh_account_state(acc, state, today)
        rem = account_remaining(acc, st)
        if rem <= 0:
            log.info("%s: skip (remaining=%s, rest=%s)", acc["username"], rem, st.get("rest_until"))
            continue
        try:
            cl = build_client(acc, insta_mod)
        except Exception as e:
            log.error("%s: login failed: %s", acc["username"], e)
            rest_account(acc, st, cooldown_h, f"login_failed:{type(e).__name__}")
            continue
        log.info("%s: logged in (quota %s/%s used)", acc["username"], st.get("count", 0), acc.get("daily_limit"))
        active.append((acc, cl))

    if not active:
        save_state(state)
        log.warning("Koi account available nahi (rest / disabled / login failed). State save kar diya.")
        return

    uid_cache: dict[str, str] = {}
    error_streak: dict[str, int] = {acc["username"]: 0 for acc, _ in active}
    sent_this_run = 0
    since_pause = 0

    while active and targets:
        if args.max is not None and sent_this_run >= args.max:
            break
        progressed = False

        for acc, cl in list(active):
            if not targets:
                break
            if args.max is not None and sent_this_run >= args.max:
                break
            uname = acc["username"]
            st = state["accounts"][uname]
            if account_remaining(acc, st) <= 0:
                active.remove((acc, cl))
                continue

            target = targets.pop(0)
            tuser = target["username"]

            try:
                uid = uid_cache.get(tuser)
                if not uid:
                    uid = str(cl.user_id_from_username(tuser))
                    uid_cache[tuser] = uid
                text = personalize(pick_template(cfg, target.get("category", "")), target)

                delay = random.uniform(min_delay, max_delay)
                log.info("%s: waiting %.0fs before DM to @%s", uname, delay, tuser)
                time.sleep(delay)

                cl.direct_send(text, [uid])

                state["sent"][tuser] = {
                    "by": uname,
                    "at": now_iso(),
                    "category": target.get("category", ""),
                    "name": target.get("name", ""),
                }
                st["count"] = safe_int(st.get("count"), 0) + 1
                append_csv(
                    SENT_CSV,
                    ["sent_at", "account", "username", "name", "category", "city", "message"],
                    {
                        "sent_at": state["sent"][tuser]["at"],
                        "account": uname,
                        "username": tuser,
                        "name": target.get("name", ""),
                        "category": target.get("category", ""),
                        "city": target.get("city", ""),
                        "message": text,
                    },
                )
                save_state(state)
                sent_this_run += 1
                progressed = True
                since_pause += 1
                error_streak[uname] = 0
                log.info("%s: SENT to @%s (%s/%s today)", uname, tuser, st["count"], acc.get("daily_limit"))

                if pause_every and since_pause >= pause_every:
                    pause = random.uniform(pause_min, pause_max)
                    log.info("Long pause %.0fs after %s sends", pause, since_pause)
                    time.sleep(pause)
                    since_pause = 0

            except Exception as e:  # noqa: BLE001 - classification below
                names = exc_names(e)
                if names & BLOCK_EXC:
                    # target was NOT sent: put back for another account / next day
                    targets.insert(0, target)
                    rest_account(acc, st, cooldown_h, type(e).__name__)
                    save_state(state)
                    active.remove((acc, cl))
                    continue
                if names & SKIP_EXC:
                    state["failed"][tuser] = {"reason": type(e).__name__, "at": now_iso(), "by": uname}
                    save_state(state)
                    log.info("%s: SKIP @%s (%s)", uname, tuser, type(e).__name__)
                    progressed = True
                    continue
                # unknown error (network/timeout/etc.): keep target for retry
                targets.insert(0, target)
                error_streak[uname] = error_streak.get(uname, 0) + 1
                log.warning("%s: error on @%s: %s: %s (streak %s)", uname, tuser, type(e).__name__, e, error_streak[uname])
                if error_streak[uname] >= 3:
                    rest_account(acc, st, 1, f"errors:{type(e).__name__}")
                    save_state(state)
                    active.remove((acc, cl))
                # thoda ruk ke next account try kare
                time.sleep(random.uniform(10, 25))

        if not progressed:
            break

    save_state(state)
    log.info(
        "Run khatam — sent this run: %s | total sent: %s | replied: %s | failed: %s | pending targets: %s",
        sent_this_run,
        len(state["sent"]),
        len(state["replied"]),
        len(state["failed"]),
        len(targets),
    )


def cmd_replies(args) -> None:
    cfg = load_config(args.config)
    state = load_state()
    settings = cfg.get("settings", {})
    amount = safe_int(settings.get("reply_check_threads", 40), 40)
    insta_mod = load_instagrapi()
    new_replies = 0

    for acc in cfg["accounts"]:
        if not acc.get("enabled", True):
            continue
        try:
            cl = build_client(acc, insta_mod)
        except Exception as e:
            log.error("%s: login failed: %s", acc["username"], e)
            continue
        try:
            threads = cl.direct_threads(amount=amount)
        except Exception as e:
            log.warning("%s: direct_threads failed: %s: %s", acc["username"], type(e).__name__, e)
            if exc_names(e) & BLOCK_EXC:
                rest_account(acc, state["accounts"].setdefault(acc["username"], {}), float(settings.get("cooldown_hours_on_block", 24)), type(e).__name__)
            continue

        own_id = str(cl.user_id)
        for th in threads:
            if not th.messages:
                continue
            last = th.messages[0]
            if str(last.user_id) == own_id:
                continue  # last message is ours -> no reply pending
            for u in th.users:
                if u.username.lower() in state["sent"] and u.username.lower() not in state["replied"]:
                    uname = u.username.lower()
                    entry = {
                        "at": now_iso(),
                        "via_account": acc["username"],
                        "thread_id": str(th.id),
                        "preview": (last.text or "")[:300],
                    }
                    state["replied"][uname] = entry
                    append_csv(
                        REPLIES_CSV,
                        ["replied_at", "account", "username", "thread_id", "preview"],
                        {
                            "replied_at": entry["at"],
                            "account": acc["username"],
                            "username": uname,
                            "thread_id": entry["thread_id"],
                            "preview": entry["preview"],
                        },
                    )
                    new_replies += 1
                    log.info("%s: REPLY from @%s: %s", acc["username"], uname, entry["preview"][:120])
                elif u.username.lower() in state["replied"]:
                    pass

    save_state(state)
    print(f"Naye replies mile: {new_replies} | total replied: {len(state['replied'])}")
    if state["replied"]:
        print("Replies list data/replies.csv mein hai — inko WhatsApp (+92 371 395 7678) pe le jao aur close karo.")


# ---------------------------------------------------------------------------- main
def main() -> None:
    parser = argparse.ArgumentParser(description="Stride Pro Max IG DM outreach")
    sub = parser.add_subparsers(dest="command", required=True)

    def add_common(p):
        p.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
        p.add_argument("--targets", type=Path, default=DEFAULT_TARGETS)

    p_stats = sub.add_parser("stats", help="Quota, sent/replied counts dikhaye")
    add_common(p_stats)
    p_stats.set_defaults(func=cmd_stats)

    p_send = sub.add_parser("send", help="DM bhejo (rotation, limits, delays)")
    add_common(p_send)
    p_send.add_argument("--dry-run", action="store_true", help="Sirf messages preview karo, bhejo nahi")
    p_send.add_argument("--max", type=int, default=None, help="Is run mein max itne DM bhejo")
    p_send.set_defaults(func=cmd_send)

    p_rep = sub.add_parser("replies", help="Naye replies check karo")
    add_common(p_rep)
    p_rep.set_defaults(func=cmd_replies)

    args = parser.parse_args()
    setup_logging()
    args.func(args)


if __name__ == "__main__":
    main()
