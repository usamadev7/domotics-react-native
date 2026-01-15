# Domotics React Native App

A clean, production-ready React Native application built with Expo and TypeScript, serving as a baseline for a domotics (home automation) application.

## Tech Stack

- **React Native** (0.81.5) - Mobile framework
- **Expo** (~54.0) - Development platform
- **TypeScript** (~5.9) - Type safety
- **React Navigation** - Stack-based navigation
- **ESLint & Prettier** - Code quality and formatting

## Project Structure

```
domotics-react-app/
├── src/
│   ├── screens/         # Screen components (e.g., HomeScreen)
│   ├── components/      # Reusable UI components (Button, Card, etc.)
│   ├── navigation/      # Navigation configuration and types
│   ├── services/        # API calls and external integrations
│   ├── hooks/           # Custom React hooks
│   ├── utils/           # Utility functions and helpers
│   └── constants/       # App constants and configuration
├── assets/              # Images, fonts, and other static files
├── App.tsx              # App entry point
└── index.ts             # Expo entry point
```

## Why This Structure?

### Separation of Concerns
Each folder has a single responsibility, making the codebase easier to navigate and maintain:
- **screens/** - Contains top-level views tied to routes
- **components/** - Houses reusable UI elements that can be used across screens
- **navigation/** - Centralizes routing logic and navigation types
- **services/** - Isolates API and external service integrations (ready for future expansion)
- **hooks/** - Custom React hooks for shared stateful logic
- **utils/** - Pure utility functions without side effects
- **constants/** - Centralized configuration values (colors, API endpoints, etc.)

### Scalability
This structure scales from simple apps to complex enterprise applications:
- Easy to add new features without restructuring
- Clear boundaries prevent code from becoming tangled
- New team members can quickly understand the organization

### TypeScript Benefits
- Type safety prevents runtime errors
- Better IDE autocomplete and refactoring
- Self-documenting code through interfaces and types

### Best Practices
- **Functional components only** - Modern React patterns with hooks
- **ESLint + Prettier** - Enforces consistent code style
- **React Navigation** - Industry-standard navigation solution
- **No premature optimization** - Clean baseline without unnecessary dependencies

## Getting Started

### Prerequisites

- Node.js (v14 or newer)
- npm or yarn
- Xcode (for iOS development on macOS)
- Android Studio (for Android development)

### Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

## Running the App

### iOS Simulator (macOS only)

```bash
npm run ios
```

**Alternative:**
```bash
npx expo start --ios
```

**Requirements:**
- Xcode must be installed
- iOS Simulator must be available
- First run may take longer as it builds the app

### Android Emulator

```bash
npm run android
```

**Alternative:**
```bash
npx expo start --android
```

**Requirements:**
- Android Studio must be installed
- An Android Virtual Device (AVD) must be created and running
- ANDROID_HOME environment variable must be set

### Development Server

To start the development server with options:

```bash
npm start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on physical device

## Available Scripts

- `npm start` - Start Expo development server
- `npm run ios` - Run on iOS simulator
- `npm run android` - Run on Android emulator
- `npm run web` - Run in web browser (experimental)
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors automatically
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

## Code Quality

### Linting

```bash
npm run lint
```

### Auto-fix linting issues

```bash
npm run lint:fix
```

### Format code

```bash
npm run format
```

### Type checking

```bash
npm run type-check
```

## Current Features

- ✅ TypeScript configuration
- ✅ ESLint & Prettier setup
- ✅ React Navigation with Stack Navigator
- ✅ HomeScreen with "App Initialized" text
- ✅ Scalable folder structure
- ✅ Functional components only

## Next Steps (Not Implemented)

This is a baseline setup. Future additions might include:

- Authentication system
- API integration layer
- State management (Context API, Redux, Zustand)
- Device control logic
- Styling framework (Tailwind/NativeWind)
- Theme system
- Testing setup (Jest, React Native Testing Library)
- CI/CD pipeline

## Troubleshooting

### iOS Simulator not opening

```bash
# Reset Expo cache
npx expo start --clear

# Or manually open simulator first
open -a Simulator
```

### Android build errors

```bash
# Clean Android build
cd android && ./gradlew clean && cd ..

# Reset Metro bundler cache
npx expo start --clear
```

### Port already in use

```bash
# Kill process on port 8081
npx kill-port 8081

# Or start on different port
npx expo start --port 8082
```

## License

This project is private and proprietary.

