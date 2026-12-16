@echo off
title Stride Pro Max - order server
cd /d "%~dp0.."
echo.
echo  Starting Stride Pro Max order server...
echo.
node server\server.js
if errorlevel 1 (
  echo.
  echo  Node.js is not installed or failed to start.
  echo  Install Node.js from https://nodejs.org then run this file again.
  echo.
)
pause
