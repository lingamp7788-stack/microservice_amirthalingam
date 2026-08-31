@echo off
title NovaShop React Frontend Server
echo Starting React Web Server at http://localhost:5000/ ...
start "" "http://localhost:5000/"
powershell -ExecutionPolicy Bypass -File "%~dp0serve-frontend.ps1"
pause
