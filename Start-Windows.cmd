@echo off
cd /d "%~dp0"
set "PATH=%~dp0;%PATH%"
where node >nul 2>nul || (echo Install Node.js 24 first & pause & exit /b 1)
set "FILE_REPORTS=1"
start "SIET local server - close to stop" cmd /k node backend/server.mjs
timeout /t 2 /nobreak >nul
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
 start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:8080
) else (
 start "" http://localhost:8080
)
