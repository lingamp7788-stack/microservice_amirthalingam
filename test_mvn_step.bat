@echo off
title Product Service Quick Check
set "JAVA_HOME=C:\Users\Amirthalingam\tools\jdk-17"
set "PATH=%JAVA_HOME%\bin;C:\Users\Amirthalingam\tools\maven\bin;%PATH%"

echo ============================================================
echo   Product Microservice Launcher
echo ============================================================
echo.
cd /d "%~dp0product-service"
call "C:\Users\Amirthalingam\tools\maven\bin\mvn.cmd" spring-boot:run -Dspring-boot.run.profiles=mysql
pause
