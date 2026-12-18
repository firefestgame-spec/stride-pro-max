@echo off
title Stride Pro Max - order server (Telegram alerts)
cd /d "%~dp0"

rem ---- apne Telegram bot ki values yahan bharo ----
set TELEGRAM_BOT_TOKEN=
set TELEGRAM_CHAT_ID=
rem ------------------------------------------------

if "%TELEGRAM_BOT_TOKEN%"=="" (
  echo.
  echo  TELEGRAM_BOT_TOKEN khaali hai - start-telegram.bat ko edit kar ke token aur chat id bharo.
  echo  Details: NOTIFICATIONS.md
  echo.
  pause
  exit /b 1
)

node server\server.js
pause
