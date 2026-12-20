@echo off
setlocal
cd /d "%~dp0"
set "JOBTREE_V5_PORT=4291"
set "JOBTREE_LUXOR_SESSION=aurora-prueba"
node server\abrir-jobtree-v5.mjs
if errorlevel 1 pause
