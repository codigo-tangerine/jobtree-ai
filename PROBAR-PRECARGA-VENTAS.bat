@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1 || goto missing
start "" "http://127.0.0.1:4289/world/predio/calle/index.html?precarga=ventas"
node server\world-preview.mjs
pause
exit /b
:missing
echo Necesitas Node.js instalado.
pause
