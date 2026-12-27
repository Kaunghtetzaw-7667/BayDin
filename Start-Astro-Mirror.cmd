@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24 or newer, then open this launcher again.
  pause
  exit /b 1
)
start "" powershell.exe -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Milliseconds 1500; Start-Process 'http://127.0.0.1:3000'"
node --disable-warning=ExperimentalWarning --env-file-if-exists=.env server.mjs
pause

