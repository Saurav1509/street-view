# Street View Mobile App

**React Native mobile application** for the Street View platform - connecting street food cart owners with consumers.

## 🎯 Features

### For Consumers
- 🗺️ **Map View** - See open carts within 5km radius on an interactive map
- 📋 **List View** - Browse carts up to 12km away with distance information
- 📍 **Location-based Search** - Automatically finds carts near you
- ⭐ **Rate & Review** - Rate carts and read reviews from other consumers
- ❤️ **Favorites** - Save your favorite carts for quick access
- 🍽️ **View Menus** - Browse detailed menus with prices and availability
- 📱 **Real-time Updates** - See which carts are open right now

### For Cart Owners
- 🛒 **Cart Management** - Create and manage your cart profile
- 🔄 **Toggle Status** - Open/close your cart with a simple switch
- 📍 **Location Updates** - Update your location when you check in
- 🍕 **Menu Management** - Add, edit, and manage menu items
- 📊 **View Ratings** - See customer ratings and reviews
- ⏳ **Approval Status** - Track your cart approval status

### For Admins
- 📊 **Dashboard** - Manage platform operations
- ✅ **Approve Carts** - Review and approve new cart owners
- 🎫 **Generate Codes** - Create approval codes for instant onboarding

## 🛠️ Tech Stack

- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **Navigation**: React Navigation 6
- **State Management**: React Context API
- **API Client**: Axios
- **Maps**: React Native Maps
- **Storage**: AsyncStorage
- **Location**: Expo Location

## 📋 Prerequisites

- **Node.js** 18+ installed
- **Expo CLI** installed globally
- **Backend API** running on `http://localhost:8015`

For testing:
- **Expo Go app** on your phone (easiest), OR
- **Android Studio** for Android emulator, OR
- **Xcode** for iOS simulator (macOS only)

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd mobile
npm install
```

### 2. Configure Backend URL

The app is pre-configured to connect to `http://localhost:8015/api/v1`.

**For testing on physical device:**
- Find your computer's local IP address
- Update `API_BASE_URL` in `src/api/index.ts`:
  ```typescript
  const API_BASE_URL = 'http://YOUR_IP_ADDRESS:8015/api/v1';
  ```

### 3. Start the App

```bash
npm start
```

This will open the Expo Developer Tools in your browser.

### 4. Run on Your Device

#### Option A: Physical Device (Easiest)
1. Install **Expo Go** app from App Store (iOS) or Play Store (Android)
2. Scan the QR code shown in the terminal/browser
3. App will load on your device

#### Option B: Android Emulator
```bash
npm run android
```

#### Option C: iOS Simulator (macOS only)
```bash
npm run ios
```

## 📱 Testing the App

### Default Credentials

**Admin Account:**
- Email: `admin@streetview.com`
- Password: `admin123`

### Test Flow

1. **Register as Consumer:**
   - Open app → Register
   - Choose "Consumer" role
   - Create account

2. **Allow Location Permission:**
   - App will request location access
   - Grant permission to see nearby carts

3. **Search for Carts:**
   - View carts on map (5km radius)
   - Switch to list view (12km radius)
   - Click on cart to view details

4. **Register as Cart Owner:**
   - Register → Choose "Cart Owner"
   - Enter approval code (get from admin) or wait for approval
   - Create your cart profile

5. **Manage Your Cart (Cart Owner):**
   - Set your location
   - Toggle open/closed status
   - Add menu items
   - View ratings

## 📂 Project Structure

```
mobile/
├── src/
│   ├── api/                    # API client and endpoints
│   │   └── index.ts           # Axios configuration & API calls
│   ├── components/             # Reusable components
│   │   ├── Loading.tsx        # Loading indicator
│   │   └── CartCard.tsx       # Cart list item
│   ├── context/               # React Context
│   │   └── AuthContext.tsx   # Authentication state
│   ├── navigation/            # Navigation configuration
│   │   └── RootNavigator.tsx # App navigation structure
│   ├── screens/               # App screens
│   │   ├── auth/             # Login & Register
│   │   ├── consumer/         # Consumer screens
│   │   ├── owner/            # Cart owner screens
│   │   └── admin/            # Admin screens
│   └── types/                 # TypeScript types
│       └── index.ts          # Shared type definitions
├── App.tsx                    # App entry point
├── app.json                   # Expo configuration
└── package.json              # Dependencies
```

## 🔧 Configuration

### app.json

Key configurations in `app.json`:

```json
{
  "expo": {
    "name": "Street View",
    "slug": "street-view",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "permissions": [
      "LOCATION",
      "ACCESS_FINE_LOCATION",
      "ACCESS_COARSE_LOCATION"
    ]
  }
}
```

## 🌍 API Configuration

Update the backend URL in `src/api/index.ts`:

```typescript
// For physical device, use your computer's IP
const API_BASE_URL = 'http://192.168.1.XXX:8015/api/v1';

// For Android emulator
const API_BASE_URL = 'http://10.0.2.2:8015/api/v1';

// For iOS simulator
const API_BASE_URL = 'http://localhost:8015/api/v1';
```

## 📱 Required Permissions

The app requires the following permissions:

- **Location** - To find nearby carts and update cart owner location
- **Internet** - To communicate with backend API

Permissions are requested at runtime when needed.

## 🐛 Troubleshooting

### Can't Connect to Backend

**Problem:** API requests fail with network error

**Solutions:**
1. Make sure backend is running: `http://localhost:8015/health`
2. Use your computer's IP instead of `localhost` for physical devices
3. For Android emulator, use `10.0.2.2` instead of `localhost`
4. Check firewall settings - allow connections on port 8015

### Location Not Working

**Problem:** Can't get user location

**Solutions:**
1. Grant location permission when prompted
2. Enable location services on your device
3. For iOS simulator: Features → Location → Custom Location
4. For Android emulator: Set location in Extended Controls

### Expo Go Issues

**Problem:** App won't load in Expo Go

**Solutions:**
1. Make sure phone and computer are on same WiFi network
2. Try connecting via tunnel: `npm start -- --tunnel`
3. Update Expo Go app to latest version
4. Clear Expo cache: `expo start -c`

### Build Errors

**Problem:** npm install fails or build errors

**Solutions:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Expo cache
expo start -c
```

## 📦 Building for Production

### Build APK (Android)

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build APK
eas build --platform android --profile preview
```

### Build IPA (iOS)

```bash
# Requires Apple Developer account
eas build --platform ios --profile preview
```

## 🎨 Customization

### Colors

Main colors used in the app:
- **Primary**: `#FF6B35` (Orange)
- **Success**: `#4CAF50` (Green)
- **Background**: `#F5F5F5` (Light Gray)

### Icons

Replace icons in:
- `assets/icon.png` - App icon (1024x1024)
- `assets/splash.png` - Splash screen (1242x2436)

## 📝 Available Scripts

```bash
# Start development server
npm start

# Start with cleared cache
npm start -- --clear

# Run on Android emulator
npm run android

# Run on iOS simulator
npm run ios

# Run in web browser (limited functionality)
npm run web

# Run TypeScript type checking
npx tsc --noEmit
```

## 🔐 Security Notes

- Tokens stored securely in AsyncStorage
- API requests timeout after 10 seconds
- Automatic token refresh on 401 responses
- No sensitive data logged in production

## 🚀 Next Steps

### Planned Features

1. **Image Upload** - Cart photos and menu item images
2. **Push Notifications** - Alert when favorite carts open
3. **In-app Chat** - Message between consumers and owners
4. **Payment Integration** - Pre-ordering and payments
5. **Social Features** - Share carts, follow owners
6. **Offline Mode** - Cache data for offline viewing
7. **Analytics** - Track popular carts and times

## 📄 License

MIT

## 🤝 Contributing

This is a POC/v0 project. Contributions welcome!

## 📞 Support

For issues or questions:
- Check backend API is running: `http://localhost:8015/health`
- Verify your network connection
- Check Expo Developer Tools for errors

---

**Version**: 1.0.0 (POC)  
**Last Updated**: July 12, 2026  
**Status**: POC Complete ✅

Set EXPO_PUBLIC_API_URL in mobile/.env to override the default. Use your computer's LAN address on a physical device, or 10.0.2.2 on the standard Android emulator.
