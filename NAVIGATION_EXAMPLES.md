# 🎯 Navigation Examples - Quick Start

## 📊 Visual Flow Diagram

```
┌─────────────────────────────────────────┐
│           App.tsx                       │
│  ┌───────────────────────────────────┐ │
│  │    RootNavigator                  │ │
│  │  ┌─────────────────────────────┐  │ │
│  │  │  NavigationContainer        │  │ │
│  │  │  ┌───────────────────────┐ │  │ │
│  │  │  │  Stack.Navigator       │ │  │ │
│  │  │  │                        │ │  │ │
│  │  │  │  ┌──────────────────┐ │ │  │ │
│  │  │  │  │ Stack.Screen     │ │ │  │ │
│  │  │  │  │  - Login         │ │ │  │ │
│  │  │  │  │  - Signup        │ │ │  │ │
│  │  │  │  │  - Home          │ │ │  │ │
│  │  │  │  │  - Dashboard     │ │ │  │ │
│  │  │  │  └──────────────────┘ │ │  │ │
│  │  │  └───────────────────────┘ │  │ │
│  │  └─────────────────────────────┘  │ │
│  └───────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

---

## 🔄 Current Navigation Flow

### **File: `src/navigation/RootNavigator.tsx`**

This is **THE MAIN CONTROLLER** - all navigation happens here!

```tsx
// 1. Import all screens
import { LoginScreen, SignupScreen } from '../screens/auth';
import HomeScreen from '../screens/HomeScreen';

// 2. Create navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

// 3. Define all routes
const RootNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        {/* Each Stack.Screen = One route */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
```

---

## ➕ Adding a New Screen - Step by Step

### **Example: Add "Settings" Screen**

#### **Step 1: Create Screen File**

`src/screens/SettingsScreen.tsx`:

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, fontSize, fontFamily } from '../theme';

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
};

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: fontSize.xxxl,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
  },
});

export default SettingsScreen;
```

#### **Step 2: Add to Types**

`src/navigation/types.ts`:

```typescript
export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Home: undefined;
  Settings: undefined; // ← ADD THIS
};
```

#### **Step 3: Register in Navigator**

`src/navigation/RootNavigator.tsx`:

```tsx
// Add import
import SettingsScreen from '../screens/SettingsScreen';

// Add screen inside Stack.Navigator
<Stack.Screen
  name="Settings"
  component={SettingsScreen}
  options={{ title: 'Settings' }}
/>
```

#### **Step 4: Navigate to It**

From any screen:

```tsx
navigation.navigate('Settings');
```

**Done!** ✅

---

## 🔐 Adding Authentication Protection

### **Quick Setup (3 Steps)**

#### **Step 1: Create Simple Auth Context**

`src/contexts/AuthContext.tsx`:

```tsx
import React, { createContext, useState, useContext, ReactNode } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

#### **Step 2: Wrap App**

`App.tsx`:

```tsx
import { AuthProvider } from './src/contexts/AuthContext';

const App = () => {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
};
```

#### **Step 3: Protect Routes**

`src/navigation/RootNavigator.tsx`:

```tsx
import { useAuth } from '../contexts/AuthContext';

const RootNavigator = () => {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isAuthenticated ? 'Home' : 'Login'}
      >
        {/* Public Routes */}
        {!isAuthenticated && (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}

        {/* Protected Routes */}
        {isAuthenticated && (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
```

#### **Step 4: Update Login**

`src/screens/auth/LoginScreen.tsx`:

```tsx
import { useAuth } from '../../contexts/AuthContext';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();

  const handleLogin = () => {
    // Your API call here
    // On success:
    login(); // This triggers re-render and shows protected screens
    navigation.replace('Home');
  };

  // ... rest of component
};
```

---

## 📋 Navigation Methods Cheat Sheet

```tsx
// Navigate to screen
navigation.navigate('Home');

// Navigate with params
navigation.navigate('Profile', { userId: '123' });

// Go back
navigation.goBack();

// Replace (can't go back)
navigation.replace('Login');

// Reset stack (clear history)
navigation.reset({
  index: 0,
  routes: [{ name: 'Home' }],
});

// Get current route name
const routeName = navigation.getState()?.routes[navigation.getState()?.index || 0]?.name;
```

---

## 🎯 Real-World Example: Profile Screen with Params

### **1. Define Type with Params**

`src/navigation/types.ts`:

```typescript
export type RootStackParamList = {
  Profile: { userId: string; name: string }; // ← Params defined here
};
```

### **2. Create Profile Screen**

`src/screens/ProfileScreen.tsx`:

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type ProfileScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Profile'>;
  route: RouteProp<RootStackParamList, 'Profile'>;
};

const ProfileScreen: React.FC<ProfileScreenProps> = ({ route }) => {
  const { userId, name } = route.params; // ← Get params here

  return (
    <View style={styles.container}>
      <Text>User ID: {userId}</Text>
      <Text>Name: {name}</Text>
    </View>
  );
};
```

### **3. Navigate with Params**

From any screen:

```tsx
navigation.navigate('Profile', {
  userId: '123',
  name: 'John Doe',
});
```

---

## 🔄 Complete Authentication Flow

```
1. App Starts
   ↓
2. RootNavigator checks isAuthenticated
   ↓
3. If false → Show LoginScreen
   ↓
4. User enters credentials
   ↓
5. LoginScreen calls login() from context
   ↓
6. isAuthenticated becomes true
   ↓
7. RootNavigator re-renders
   ↓
8. Shows protected screens (Home, Dashboard, etc.)
   ↓
9. User can navigate between protected screens
   ↓
10. User clicks logout → calls logout()
    ↓
11. isAuthenticated becomes false
    ↓
12. Back to LoginScreen
```

---

## ✅ Checklist: Adding a New Protected Screen

- [ ] Create screen component in `src/screens/`
- [ ] Add route type to `src/navigation/types.ts`
- [ ] Import screen in `src/navigation/RootNavigator.tsx`
- [ ] Add `<Stack.Screen>` inside protected routes section
- [ ] Test navigation from another screen
- [ ] Verify it's protected (not accessible when logged out)

---

## 🚀 Quick Tips

1. **Always add to types first** - TypeScript will catch errors
2. **Use `navigation.replace()`** for login/logout (prevents going back)
3. **Use `navigation.goBack()`** for cancel/back buttons
4. **Use `navigation.reset()`** to clear navigation history
5. **Check `isAuthenticated`** before showing protected screens

---

**You're ready to build!** 🎉
