@echo off
chcp 65001 >nul
setlocal
title Frame BG Remover Local Server

cd /d "%~dp0"
set "EXIT_CODE=0"
set "APP_URL=http://127.0.0.1:5177/"
set "APP_PORT=5177"

echo.
echo Frame BG Remover local server
echo Project directory: %CD%
echo URL: %APP_URL%
echo Close this CMD window to stop the website.
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Install Node.js first, then run this script again.
  set "EXIT_CODE=1"
  goto :hold
)

if not exist "node_modules\.bin\http-server.cmd" (
  echo Local dependencies were not found. Running npm install...
  call npm install
  if errorlevel 1 (
    set "EXIT_CODE=1"
    echo npm install failed.
    goto :hold
  )
)

powershell -NoProfile -ExecutionPolicy Bypass -Command "if (Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort %APP_PORT% -State Listen -ErrorAction SilentlyContinue) { exit 0 } exit 1" >nul 2>nul
if not errorlevel 1 (
  echo Port %APP_PORT% is already in use. A local server is already running.
  echo Opening the existing URL: %APP_URL%
  echo If this is not the Frame BG Remover page, close the other process using port %APP_PORT% and run this script again.
  start "" "%APP_URL%"
  set "EXIT_CODE=0"
  goto :hold
)

echo Starting local server. The page will open automatically when the server is ready.
echo Runtime logs are shown in this window.
echo.
call npm start
set "EXIT_CODE=%errorlevel%"
echo.
echo Local server stopped. Exit code: %EXIT_CODE%

:hold
echo.
pause
exit /b %EXIT_CODE%
