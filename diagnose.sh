#!/bin/bash

echo "========================================"
echo "Street View - Connection Diagnostics"
echo "========================================"
echo ""

echo "[Step 1] Finding your IP address..."
if command -v ipconfig &> /dev/null; then
    # Windows
    ipconfig | grep "IPv4" | head -1
else
    # Mac/Linux
    ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1
fi
echo ""

echo "[Step 2] Testing backend health on localhost..."
curl -s http://localhost:8015/health
echo ""
echo ""

echo "[Step 3] Testing login endpoint..."
curl -s -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@streetview.com","password":"admin123"}'
echo ""
echo ""

echo "========================================"
echo "If Step 2 or 3 failed, your backend is not running."
echo "Start it with: cd backend && go run cmd/main.go"
echo ""
echo "Update mobile/src/api/index.ts with YOUR computer's IP"
echo "If using Windows, allow port 8015 in Windows Firewall"
echo "========================================"
