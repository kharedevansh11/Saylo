# Saylo Mobile

AI-powered messaging assistant mobile app built with React Native and Expo.

## Features

- Device-based authentication with optional account linking
- Anonymous usage → upgrade to premium
- Context-aware AI reply generation
- In-app subscriptions (RevenueCat)
- Clean, minimal UI

## Tech Stack

- **Framework**: React Native (Expo)
- **Navigation**: React Navigation
- **State Management**: React Context
- **API Client**: Axios
- **Subscriptions**: RevenueCat
- **Storage**: Expo SecureStore

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Update `src/config/environment.ts` with your API URL:

```typescript
const ENV = {
  dev: {
    apiUrl: 'http://localhost:3000/api/v1', // Your backend URL
  },
  // ...
};
```

### 3. Configure RevenueCat

1. Create a RevenueCat account at https://www.revenuecat.com
2. Set up your app in the RevenueCat dashboard
3. Update `app.json` with your RevenueCat public API key
4. Update `src/services/revenuecat.service.ts` with your API keys

### 4. Start Development Server

```bash
npm start
```

This will open Expo Go. You can then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your device

## Project Structure

```
mobile/
├── src/
│   ├── config/         # Environment configuration
│   ├── context/        # React Context providers
│   ├── screens/        # Screen components
│   ├── services/       # API and business logic
│   └── ...
├── App.tsx             # Root component
├── app.json            # Expo configuration
└── package.json
```

## Screens

### MainScreen
- Single-page flow: Input → Context → Intent → Results
- Stepper UI with back navigation
- Copy-to-clipboard functionality

### SubscriptionScreen
- Display current tier and usage
- In-app purchase flow (RevenueCat)
- Restore purchases functionality

## Development

```bash
# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on web (for testing)
npm run web
```

## Building for Production

### iOS

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for iOS
eas build --platform ios

# Submit to App Store
eas submit --platform ios
```

### Android

```bash
# Build for Android
eas build --platform android

# Submit to Google Play
eas submit --platform android
```

## Environment Variables

Set these in `app.json` under `extra`:

- `apiUrl` - Backend API URL
- `env` - Environment (dev/staging/prod)

## Testing

Run the app with a local backend:

1. Start backend: `cd ../backend && npm run dev`
2. Update `apiUrl` in `src/config/environment.ts` to point to your local IP
3. Start mobile app: `npm start`

## License

Private
