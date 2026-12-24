@echo off
title Campus Complaint System
cd /d "%~dp0server"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org and try again.
  pause
  exit /b 1
)

if not exist node_modules\express (
  echo Installing packages. This happens only once and needs internet...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo The packages could not be installed. Check the internet connection.
    pause
    exit /b 1
  )
)

echo.
echo Keep this window open. Press Ctrl+C to stop the website.
echo.
node src\index.js
pause
