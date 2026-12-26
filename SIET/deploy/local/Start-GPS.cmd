@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul
if not errorlevel 1 (
 node.exe Start-GPS.cjs
 goto end
)
where py.exe >nul 2>nul
if not errorlevel 1 (
 py.exe -3 Start-GPS.py
 goto end
)
python.exe Start-GPS.py
:end
if errorlevel 1 echo Check that Python 3 or Node.js is installed and port 8765 is free.
pause
