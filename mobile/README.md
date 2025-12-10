# MoleCheck AI - Mobile App

React Native + Expo mobile application for iOS and Android.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start Expo development server
npm start

# Then press:
# - 'i' for iOS simulator (Mac only)
# - 'a' for Android emulator
# - Scan QR code with Expo Go app on physical device
```

## 📋 Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator
- Or physical device with Expo Go app

## ⚙️ Configuration

Update API URL in `src/constants/index.ts`:

```typescript
export const API_CONFIG = {
  baseURL: __DEV__ ? 'http://localhost:3000' : 'https://api.molecheck.ai',
  timeout: 30000,
};
```

For local development with physical device, use your computer's IP:
```typescript
baseURL: 'http://192.168.1.100:3000'  // Replace with your IP
```

## 🗂️ Project Structure

```
mobile/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   └── index.ts
│   ├── constants/         # Colors, spacing, config
│   │   └── index.ts
│   ├── navigation/        # Navigation setup
│   │   └── index.tsx
│   ├── screens/           # App screens
│   │   ├── OnboardingScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── ScanEntryScreen.tsx
│   │   ├── CameraScreen.tsx
│   │   ├── ScanResultScreen.tsx
│   │   ├── LesionDetailScreen.tsx
│   │   ├── CalendarScreen.tsx
│   │   ├── MoreScreen.tsx
│   │   ├── PaywallScreen.tsx
│   │   └── index.ts
│   ├── services/          # API client
│   │   └── api.service.ts
│   ├── store/             # Zustand state management
│   │   └── index.ts
│   └── types/             # TypeScript types
│       └── index.ts
├── App.tsx                # App entry point
├── app.json               # Expo configuration
└── package.json
```

## 🎨 Design System

### Colors
- Primary Blue: `#346EBF`
- Accent Peach: `#FFB58A`
- Accent Coral: `#FF5A5F`
- Background: `#F9F9FB`

### Risk Colors
- Low: Green `#34C759`
- Monitor: Orange `#FF9500`
- High: Red `#FF3B30`

All defined in `src/constants/index.ts`

## 📱 Features

### Free Tier
- Track 1 mole with unlimited photos
- AI risk hints (ABCDE indicators)
- Reminders

### Premium Tier
- Unlimited mole tracking
- Side-by-side comparisons
- Doctor report export
- Family tracking

## 🔐 State Management

Using **Zustand** for global state:

```typescript
// Access state
const { user, isAuthenticated } = useStore();

// Call actions
const { login, logout } = useStore();
```

State includes:
- User authentication
- Current profile
- Loading states
- Errors

## 🌐 API Integration

API client in `src/services/api.service.ts`:

```typescript
import { api } from '../services/api.service';

// Set token
api.setToken(token);

// Make requests
const lesions = await api.getLesions(profileId);
await api.uploadPhoto(lesionId, imageUri);
```

## 📸 Camera Integration

Using `expo-camera`:

```typescript
import { Camera } from 'expo-camera';

// Request permission
const { status } = await Camera.requestCameraPermissionsAsync();

// Capture photo
const photo = await cameraRef.takePictureAsync({
  quality: 0.8,
});
```

## 🧪 Testing

```bash
# Run tests (TODO: implement tests)
npm test
```

Recommended testing stack:
- Jest + React Native Testing Library
- Detox for E2E testing
- Expo preview builds for device testing

## 📦 Building for Production

### Using EAS Build (Recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build iOS
eas build --platform ios

# Build Android
eas build --platform android
```

### Manual Build

```bash
# iOS
npx expo prebuild --platform ios
open ios/MoleCheckAI.xcworkspace

# Android
npx expo prebuild --platform android
cd android && ./gradlew bundleRelease
```

## 🚀 Deployment

See main [DEPLOYMENT.md](../docs/DEPLOYMENT.md) for full guide.

### App Store Submission

1. **Prepare assets:**
   - App icon (1024x1024px)
   - Screenshots (all required sizes)
   - Privacy policy URL
   - App description

2. **Build:**
   ```bash
   eas build --platform ios --profile production
   ```

3. **Submit:**
   - Upload to App Store Connect
   - Fill metadata
   - Submit for review

### Google Play Submission

1. **Build AAB:**
   ```bash
   eas build --platform android --profile production
   ```

2. **Upload to Play Console**

3. **Complete store listing**

## 🔄 Over-The-Air Updates

Push updates without app store review:

```bash
# Configure
eas update:configure

# Publish update
eas update --branch production --message "Bug fixes"
```

Users automatically download updates.

**Note:** Only for JS/assets, not native code changes.

## 📊 Analytics

Add analytics service:

```typescript
// Expo Analytics
import * as Analytics from 'expo-analytics';

// Firebase Analytics
import analytics from '@react-native-firebase/analytics';

// Track event
await analytics().logEvent('scan_completed', {
  lesionId: lesion.id,
  riskLevel: result.riskLevel,
});
```

## 🔔 Push Notifications

Using `expo-notifications`:

```typescript
import * as Notifications from 'expo-notifications';

// Request permission
await Notifications.requestPermissionsAsync();

// Schedule notification
await Notifications.scheduleNotificationAsync({
  content: {
    title: 'Time for your monthly skin check!',
    body: 'Open MoleCheck AI to take photos',
  },
  trigger: {
    date: nextCheckDate,
  },
});
```

## 🎨 UI Components

Reusable components in `src/components/`:

### Button
```tsx
<Button
  title="Sign In"
  onPress={handleLogin}
  variant="primary"
  size="large"
  loading={isLoading}
/>
```

### Input
```tsx
<Input
  label="Email"
  placeholder="Enter your email"
  value={email}
  onChangeText={setEmail}
  error={errors.email}
/>
```

### Card
```tsx
<Card style={styles.customCard}>
  <Text>Content</Text>
</Card>
```

## 🌍 Internationalization (Future)

Add i18n support:

```bash
npm install i18n-js
```

## 🔒 Security

- Tokens stored in `expo-secure-store`
- HTTPS for all API requests
- No sensitive data in AsyncStorage
- Camera permissions properly requested
- Input validation before API calls

## 📝 License

See main project README.md

## 🐛 Debugging

```bash
# View logs
npx expo start

# iOS logs
xcrun simctl spawn booted log stream --predicate 'processImagePath contains "Expo"'

# Android logs
adb logcat
```

## 🎯 Performance

Tips for optimization:
- Use `React.memo` for expensive components
- Implement virtualized lists for long photo timelines
- Optimize images before upload
- Use `useMemo` and `useCallback`
- Lazy load screens with React.lazy

## 📚 Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [React Native](https://reactnative.dev/)
- [Zustand](https://github.com/pmndrs/zustand)
