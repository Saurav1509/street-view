# Mobile App Connection Troubleshooting

## Issue: Login fails with "Login Failed" error

This guide will help you diagnose and fix connection issues between your mobile app and the backend server.

## Step 1: Verify Backend is Running

1. Open a terminal and run:
```bash
cd backend
go run cmd/main.go
```

2. You should see output like:
```
Successfully connected to database
Super admin initialized
Server starting on port 8015
```

3. Keep this terminal open while testing the mobile app.

## Step 2: Test Backend from Your Computer

Open another terminal and test if the backend responds:

```bash
curl http://localhost:8015/health
```

You should see: `{"status":"ok"}`

## Step 3: Find Your Computer's IP Address

### On Windows:
```bash
ipconfig
```

Look for "IPv4 Address" under your active network adapter (usually Wi-Fi or Ethernet).
Example: `192.168.1.100`

### On Mac/Linux:
```bash
ifconfig
```

Look for `inet` address under your active network interface.

## Step 4: Test Backend from Your Network IP

Test if the backend is accessible from your network IP:

```bash
curl http://YOUR_IP:8015/health
```

Replace `YOUR_IP` with the IP address you found in Step 3.

**If this fails**, you have a firewall issue. Continue to Step 5.

**If this works**, skip to Step 6.

## Step 5: Allow Backend Through Windows Firewall

### Option A: Using PowerShell (Recommended)
Run PowerShell **as Administrator** and execute:

```powershell
New-NetFirewallRule -DisplayName "Street View Backend" -Direction Inbound -LocalPort 8015 -Protocol TCP -Action Allow
```

### Option B: Manual Configuration
1. Open Windows Firewall settings
2. Click "Advanced settings"
3. Click "Inbound Rules" → "New Rule"
4. Select "Port" → Next
5. Select "TCP" and enter "8015" → Next
6. Select "Allow the connection" → Next
7. Check all profiles → Next
8. Name it "Street View Backend" → Finish

### Option C: Temporarily Disable Firewall (Not Recommended)
Only for testing - remember to re-enable it:
1. Windows Security → Firewall & network protection
2. Turn off for Private network

After making firewall changes, test again with:
```bash
curl http://YOUR_IP:8015/health
```

## Step 6: Update Mobile App IP Address

1. Open `mobile/src/api/index.ts`
2. Find line ~22: `const API_BASE_URL = 'http://192.168.1.100:8015/api/v1';`
3. Replace `192.168.1.100` with YOUR computer's IP address from Step 3
4. Save the file

The Metro bundler should automatically reload the app.

## Step 7: Test Login from Mobile

1. Make sure both your phone and computer are on the **same Wi-Fi network**
2. In the Expo Go app, scan the QR code again if needed
3. Try logging in with:
   - Email: `admin@streetview.com`
   - Password: `admin123`

## Step 8: Check Logs for Errors

### Backend Logs
Look at the terminal where backend is running. You should see logs like:
```
[GIN] 2026/07/19 - 12:30:00 | 200 |  1.234567ms | 192.168.1.100 | POST "/api/v1/auth/login"
```

### Mobile Logs
In the terminal where Metro bundler is running, you should see console logs:
```
🔐 Attempting login with: { email: 'admin@streetview.com' }
📡 API URL: http://192.168.1.100:8015/api/v1/auth/login
✅ Login successful: { token: '...', user: {...} }
```

**If you see error logs**, note down:
- HTTP status code (e.g., 401, 404, 500)
- Error message
- Network error code (e.g., ECONNREFUSED, ETIMEDOUT)

## Common Issues and Solutions

### Issue: "Network Error" or "ECONNREFUSED"
**Solution**: Backend is not reachable from your phone
- Check if backend is running
- Verify Windows Firewall allows port 8015
- Ensure phone and computer are on same Wi-Fi network

### Issue: "401 Unauthorized"
**Solution**: Wrong credentials or backend issue
- Verify you're using correct credentials: `admin@streetview.com` / `admin123`
- Check backend logs for error details

### Issue: "Cannot find module" or App crashes
**Solution**: Dependencies issue
```bash
cd mobile
rm -rf node_modules
npm install --legacy-peer-deps
npm start -- --clear
```

### Issue: "ETIMEDOUT"
**Solution**: Request taking too long
- Check your Wi-Fi connection speed
- Backend might be slow to respond
- Try increasing timeout in `mobile/src/api/index.ts` (line 30)

### Issue: Different subnet
**Solution**: Phone and computer might be on different networks
- Make sure both are connected to the same Wi-Fi network
- Some routers have "AP Isolation" enabled - disable it in router settings
- Try using mobile hotspot from your phone and connect computer to it

## Quick Test Commands

### Test from computer:
```bash
# Health check
curl http://localhost:8015/health

# Login test
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@streetview.com\",\"password\":\"admin123\"}"
```

### Test from network IP:
```bash
# Replace YOUR_IP with actual IP
curl http://YOUR_IP:8015/health

curl -X POST http://YOUR_IP:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@streetview.com\",\"password\":\"admin123\"}"
```

## Still Not Working?

If you've tried all the above steps, share these details:

1. Backend logs (copy the output)
2. Mobile app console logs (in Metro bundler terminal)
3. Output of `curl http://YOUR_IP:8015/health`
4. Your computer's IP address
5. Whether phone and computer are on same Wi-Fi network
6. Any error messages you see in the app

## Alternative: Use Android Emulator

If you can't get physical device working, use an Android emulator:

1. Install Android Studio
2. Create a virtual device (API 34 recommended)
3. Update `mobile/src/api/index.ts` to use `http://10.0.2.2:8015/api/v1`
4. Run: `npm run android`

The emulator uses `10.0.2.2` to access `localhost` on your computer.
