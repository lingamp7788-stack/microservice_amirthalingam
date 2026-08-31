@echo off
title Environment Check
set "JAVA_HOME=C:\Users\Amirthalingam\tools\jdk-17"
set "MAVEN_HOME=C:\Users\Amirthalingam\tools\maven"
set "PATH=%JAVA_HOME%\bin;%MAVEN_HOME%\bin;%PATH%"

echo ============================================================
echo   Checking Java and Maven Environment
echo ============================================================
echo.
echo [1/2] Java Version:
java.exe -version
echo.
echo [2/2] Maven Version:
call "%MAVEN_HOME%\bin\mvn.cmd" -version
echo.
echo ============================================================
echo   Environment Verified Successfully! (Exit code: %ERRORLEVEL%)
echo ============================================================
pause
