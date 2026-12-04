@echo off
cd /d "%~dp0"
title House Walkthrough - Local Server
echo.
echo ==========================================
echo Interactive House Walkthrough - Starting
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required. Install it from https://nodejs.org
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing dependencies. Please wait...
  call npm install
  if errorlevel 1 (
    echo Dependency install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Local URL: http://localhost:5173
echo.
start "House Walkthrough Server" cmd /k "npm run dev"
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173"
