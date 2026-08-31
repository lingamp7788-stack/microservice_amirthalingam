@echo off
title Product Service [Port 8081]
set "JAVA_HOME=C:\Users\Amirthalingam\.jdks\ms-17.0.20.1"
set "MAVEN_HOME=C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.1\plugins\maven-plugin\lib\maven3"
set "MAVEN_OPTS=-Djavax.net.ssl.trustStoreType=WINDOWS-ROOT"
set "PATH=%JAVA_HOME%\bin;%MAVEN_HOME%\bin;%PATH%"
cd /d "%~dp0product-service"
echo ============================================================
echo   Starting Product Microservice on Port 8081
echo ============================================================
if exist "target\product-service-1.0.0.jar" (
    "%JAVA_HOME%\bin\java.exe" -jar target\product-service-1.0.0.jar
) else (
    call "%MAVEN_HOME%\bin\mvn.cmd" spring-boot:run
)
pause
