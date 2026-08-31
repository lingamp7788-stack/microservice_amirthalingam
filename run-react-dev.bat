@echo off
title NovaShop React Vite Dev Server
echo ============================================================
echo   Starting NovaShop React Vite Dev Server (Port 3000)
echo ============================================================
echo.
cd /d "%~dp0frontend-react"
call npm.cmd run dev
pause
