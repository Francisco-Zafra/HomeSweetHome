@echo off
chcp 65001 >nul
title Casa en la red
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto sinnode
node fuente\servidor.mjs --red
if errorlevel 1 pause
exit /b
:sinnode
echo No se encuentra Node.js. Instalalo desde https://nodejs.org y vuelve a abrir este archivo.
pause
