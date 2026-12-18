@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"
title Stride Pro Max - Free Public Server

if not exist temp mkdir temp
if not exist temp\admin-token.txt (
  for /f "delims=" %%T in ('node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"') do set "NEWTOK=%%T"
  > temp\admin-token.txt echo !NEWTOK!
)
set /p ADMIN_TOKEN=<temp\admin-token.txt
if not exist temp\ntfy-topic.txt (
  for /f "delims=" %%T in ('node -e "console.log('spm-orders-' + require('crypto').randomBytes(6).toString('hex'))"') do set "NEWTOPIC=%%T"
  > temp\ntfy-topic.txt echo !NEWTOPIC!
)
set /p NTFY_TOPIC=<temp\ntfy-topic.txt
set PORT=3111

if not exist tools\cloudflared.exe (
  echo Downloading free Cloudflare tunnel client...
  powershell -NoProfile -Command "New-Item -ItemType Directory -Force tools | Out-Null; Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile 'tools/cloudflared.exe' -UseBasicParsing"
)

echo.
echo  Admin token (keep private): %ADMIN_TOKEN%
echo  Saved in: temp\admin-token.txt
echo.
echo  Free phone alerts (no account): open or subscribe in the ntfy app:
echo    https://ntfy.sh/%NTFY_TOPIC%
echo  Saved in: temp\ntfy-topic.txt
echo.
echo  Starting order server on port %PORT%...
start "Stride Pro Max server" cmd /k "set ADMIN_TOKEN=%ADMIN_TOKEN%&& set NTFY_TOPIC=%NTFY_TOPIC%&& set PORT=%PORT%&& node server\server.js"
timeout /t 2 /nobreak >nul

echo  Starting free public tunnel. Your public URL will appear below:
echo  (look for https://something.trycloudflare.com)
echo  Keep this window open. Closing it or sleeping the PC stops the public link.
echo.
tools\cloudflared.exe tunnel --url http://localhost:%PORT% --no-autoupdate --protocol http2
