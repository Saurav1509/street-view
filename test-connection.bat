@echo off
echo ========================================
echo Street View - Connection Test
echo ========================================
echo.

echo [1/5] Finding your computer's IP address...
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    set IP=!IP:~1!
    echo Found IP: !IP!
)
echo.

echo [2/5] Testing backend on localhost...
curl -s http://localhost:8015/health
if %errorlevel% == 0 (
    echo ✓ Backend is running on localhost
) else (
    echo ✗ Backend is NOT running on localhost
    echo   Please start backend: cd backend ^&^& go run cmd/main.go
)
echo.

echo [3/5] Testing backend on network IP...
curl -s http://%IP%:8015/health
if %errorlevel% == 0 (
    echo ✓ Backend is accessible from network
) else (
    echo ✗ Backend is NOT accessible from network
    echo   This is likely a Windows Firewall issue
)
echo.

echo [4/5] Testing login endpoint...
curl -X POST http://localhost:8015/api/v1/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@streetview.com\",\"password\":\"admin123\"}"
echo.

echo [5/5] Summary
echo ========================================
echo.
echo Your computer IP: %IP%
echo Backend URL for mobile: http://%IP%:8015/api/v1
echo.
echo Update this in mobile/src/api/index.ts (line 22):
echo   const API_BASE_URL = 'http://%IP%:8015/api/v1';
echo.
echo If step 3 failed, run this PowerShell command as Administrator:
echo   New-NetFirewallRule -DisplayName "Street View Backend" -Direction Inbound -LocalPort 8015 -Protocol TCP -Action Allow
echo.
pause
