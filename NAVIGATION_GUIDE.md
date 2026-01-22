# 🧭 Navigation Guide - Mydomotics App

## 📍 Navigation Flow Overview

```
App.tsx
  └── RootNavigator (NavigationContainer)
      └── Stack Navigator
          ├── Auth Stack (Login, Signup, Forgot, Success)
          └── App Stack (Home, Dashboard, Settings, etc.)
```

## 🏗️ Current Navigation Structure

### 1. **Entry Point: `App.tsx`**
```tsx
import { RootNavigator } from './src/navigation';

const App = () => {
  return <RootNavigator />;
};
```

### 2. **Main Navigator: `src/navigation/RootNavigator.tsx`**
This is where **ALL navigation is controlled**. It contains:
- `NavigationContainer` - Wraps everything
- `Stack.Navigator` - Defines all routes
- `Stack.Screen` - Each screen in your app

### 3. **Type Definitions: `src/navigation/types.ts`**
Defines TypeScript types for all routes and their parameters.

---

## 🎯 How Navigation Works

### **Step 1: Define Routes in `types.ts`**

```typescript
export type RootStackParamList = {
  // Auth screens
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  Success: { type: string };
  
  // App screens
  Home: undefined;
  Dashboard: undefined;
  Settings: undefined;
  Profile: { userId: string }; // Example with params
};
```

### **Step 2: Register Screens in `RootNavigator.tsx`**

```tsx
<Stack.Navigator initialRouteName="Login">
  {/* Auth Screens */}
  <Stack.Screen name="Login" component={LoginScreen} />
  <Stack.Screen name="Signup" component={SignupScreen} />
  
  {/* App Screens */}
  <Stack.Screen name="Home" component={HomeScreen} />
  <Stack.Screen name="Dashboard" component={DashboardScreen} />
</Stack.Navigator>
```

### **Step 3: Navigate Between Screens**

In any component, use the `navigation` prop:

```tsx
// Navigate to a screen
navigation.navigate('Home');

// Navigate with parameters
navigation.navigate('Profile', { userId: '123' });

// Go back
navigation.goBack();

// Replace current screen
navigation.replace('Login');
```

---

## ➕ How to Add a New Screen

### **Example: Adding a "Dashboard" Screen**

#### **Step 1: Create the Screen Component**

Create `src/screens/DashboardScreen.tsx`:

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { colors, spacing, fontSize, fontFamily } from '../../theme';

type DashboardScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Dashboard'>;
};

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.subtitle}>Welcome to your dashboard</Text>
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
  subtitle: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
  },
});

export default DashboardScreen;
```

#### **Step 2: Add Route Type**

Update `src/navigation/types.ts`:

```typescript
export type RootStackParamList = {
  // ... existing routes
  Dashboard: undefined; // Add this
};
```

#### **Step 3: Register in Navigator**

Update `src/navigation/RootNavigator.tsx`:

```tsx
import DashboardScreen from '../screens/DashboardScreen'; // Add import

// Inside Stack.Navigator:
<Stack.Screen
  name="Dashboard"
  component={DashboardScreen}
  options={{
    title: 'Dashboard',
  }}
/>
```

#### **Step 4: Navigate to It**

From any screen:

```tsx
navigation.navigate('Dashboard');
```

---

## 🔐 How to Add Authentication Protection

### **Method 1: Conditional Navigation (Recommended)**

Create an auth context to track login state, then conditionally render screens.

#### **Step 1: Create Auth Context**

Create `src/contexts/AuthContext.tsx`:

```tsx
import React, { createContext, useState, useContext, ReactNode } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  user: { email: string } | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<{ email: string } | null>(null);

  const login = () => {
    setIsAuthenticated(true);
    setUser({ email: 'user@example.com' });
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

#### **Step 2: Wrap App with AuthProvider**

Update `App.tsx`:

```tsx
import { AuthProvider } from './src/contexts/AuthContext';
import { RootNavigator } from './src/navigation';

const App = () => {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
};
```

#### **Step 3: Create Protected Route Component**

Create `src/components/navigation/ProtectedRoute.tsx`:

```tsx
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { colors } from '../../theme';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});

export default ProtectedRoute;
```

#### **Step 4: Update RootNavigator with Conditional Screens**

Update `src/navigation/RootNavigator.tsx`:

```tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { LoginScreen, SignupScreen } from '../screens/auth';
import { HomeScreen } from '../screens';
import DashboardScreen from '../screens/DashboardScreen';
import ProtectedRoute from '../components/navigation/ProtectedRoute';
import { RootStackParamList } from './types';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isAuthenticated ? 'Home' : 'Login'}
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: {
            fontWeight: '600',
          },
          headerShadowVisible: false,
        }}
      >
        {/* Public Routes (No Auth Required) */}
        {!isAuthenticated ? (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Signup"
              component={SignupScreen}
              options={{ headerShown: false }}
            />
          </>
        ) : (
          <>
            {/* Protected Routes (Auth Required) */}
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Home' }}
            />
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
              options={{ title: 'Dashboard' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
```

#### **Step 5: Update Login to Set Auth State**

Update `src/screens/auth/LoginScreen.tsx`:

```tsx
import { useAuth } from '../../contexts/AuthContext';

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { login } = useAuth(); // Get login function

  const handleLogin = () => {
    // Your API call here
    // On success:
    login(); // Set authenticated state
    navigation.replace('Home'); // Navigate to home
  };

  // ... rest of component
};
```

---

## 🎯 Method 2: Separate Auth and App Navigators (Alternative)

For more complex apps, you can separate auth and app navigation:

### **Create `src/navigation/AuthNavigator.tsx`:**

```tsx
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen, SignupScreen, ForgotPasswordScreen } from '../screens/auth';
import { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
};
```

### **Create `src/navigation/AppNavigator.tsx`:**

```tsx
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens';
import DashboardScreen from '../screens/DashboardScreen';
import { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

export const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: true }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
    </Stack.Navigator>
  );
};
```

### **Update `RootNavigator.tsx`:**

```tsx
import { useAuth } from '../contexts/AuthContext';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';

const RootNavigator = () => {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};
```

---

## 📋 Quick Reference: Navigation Methods

### **Navigate to Screen**
```tsx
navigation.navigate('ScreenName');
```

### **Navigate with Parameters**
```tsx
navigation.navigate('Profile', { userId: '123', name: 'John' });
```

### **Go Back**
```tsx
navigation.goBack();
```

### **Replace Current Screen**
```tsx
navigation.replace('Login'); // Can't go back
```

### **Reset Navigation Stack**
```tsx
navigation.reset({
  index: 0,
  routes: [{ name: 'Home' }],
});
```

### **Get Route Parameters**
```tsx
const { userId } = route.params; // In screen component
```

---

## 🔄 Complete Flow Example

### **User Journey:**

1. **App Starts** → `App.tsx` renders `RootNavigator`
2. **Check Auth** → `RootNavigator` checks `isAuthenticated`
3. **If Not Authenticated** → Show `LoginScreen`
4. **User Logs In** → `LoginScreen` calls `login()` from context
5. **Auth State Updates** → `RootNavigator` re-renders
6. **Show App Screens** → User sees `HomeScreen` or `DashboardScreen`
7. **User Logs Out** → Calls `logout()` → Back to `LoginScreen`

---

## 📁 File Structure Summary

```
src/
├── navigation/
│   ├── RootNavigator.tsx    ← Main navigation controller
│   ├── types.ts              ← Route type definitions
│   ├── AuthNavigator.tsx    ← (Optional) Auth-only navigator
│   └── AppNavigator.tsx     ← (Optional) App-only navigator
├── contexts/
│   └── AuthContext.tsx      ← Authentication state management
├── screens/
│   ├── auth/                ← Auth screens
│   └── DashboardScreen.tsx  ← Your new screens
└── components/
    └── navigation/
        └── ProtectedRoute.tsx ← (Optional) Route protection component
```

---

## ✅ Best Practices

1. **Always define types** in `types.ts` before adding screens
2. **Use TypeScript** for navigation props (prevents errors)
3. **Keep navigation logic** in `RootNavigator.tsx`
4. **Use context** for global state (auth, user data)
5. **Separate concerns** - Auth screens vs App screens
6. **Handle loading states** when checking authentication

---

## 🚀 Next Steps

1. Create `AuthContext` for managing auth state
2. Add protected routes using conditional rendering
3. Update login/signup to set auth state
4. Add logout functionality
5. Persist auth state (AsyncStorage) for app restarts

---

**You now have full control over navigation!** 🎉
