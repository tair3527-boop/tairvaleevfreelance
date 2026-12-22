@echo off
setlocal
cd /d "%~dp0"
echo Starting FORMA local preview...
echo Keep this window open while viewing the site.
where py >nul 2>nul
if not errorlevel 1 (
  start "FORMA browser" cmd /c "timeout /t 2 /nobreak >nul ^& start http://127.0.0.1:8000/"
  py -m http.server 8000
) else (
  start "FORMA browser" cmd /c "timeout /t 2 /nobreak >nul ^& start http://127.0.0.1:8000/"
  python -m http.server 8000
)
echo.
echo Server stopped.
pause
