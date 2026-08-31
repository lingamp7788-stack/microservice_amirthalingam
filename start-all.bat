@echo off
title Online Shopping Microservices Launcher
echo ============================================================
echo   STARTING 2-MICROSERVICE ONLINE SHOPPING FULL SYSTEM
echo ============================================================
echo.

echo [1/4] Starting Product Service on Port 8081...
start "Product-Service (8081)" cmd /k "call \"%~dp0run-product-service.bat\""

timeout /t 3 /nobreak > nul

echo [2/4] Starting Order Service on Port 8082...
start "Order-Service (8082)" cmd /k "call \"%~dp0run-order-service.bat\""

timeout /t 3 /nobreak > nul

echo [3/4] Starting React Vite Frontend Server on Port 3000...
start "Frontend-React (3000)" cmd /k "call \"%~dp0run-react-dev.bat\""

timeout /t 2 /nobreak > nul

echo [4/4] Opening Web Application in your default browser...
start "" "http://localhost:3000/"

echo.
echo ============================================================
echo   ALL SERVICES ARE UP AND RUNNING!
echo   - Web Frontend:    http://localhost:3000/
echo   - Product Service: http://localhost:8081/api/products
echo   - Order Service:   http://localhost:8082/api/orders
echo   - H2/DB Consoles:  http://localhost:8081/h2-console
echo ============================================================
pause
