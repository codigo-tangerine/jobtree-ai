@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1 || goto :missing
where python.exe >nul 2>&1 || goto :missing
node server\abrir-jobtree-v5.mjs
if errorlevel 1 pause
exit /b
:missing
echo Necesitas Node.js y Python para levantar JobTree V5.
pause
