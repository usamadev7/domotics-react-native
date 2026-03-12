import React, { useEffect, useRef, useCallback } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen, SignupScreen, ForgotPasswordScreen, SuccessScreen } from '../screens/auth';
import HomeScreen from '../screens/HomeScreen';
import AvatarSettingsScreen from '../screens/AvatarSettingsScreen';
import {
  HygieneAgentOverviewScreen,
  HygieneAgentSettingsScreen,
  AgentPermissionsScreen,
  TestHygieneAgentScreen,
} from '../screens/hygiene';
import { AddGatewayScreen } from '../screens/gateway';
import { AddAreaScreen } from '../screens/area';
import { DeviceScreen, SelectDeviceTypeScreen, AddDeviceFormScreen, EditDeviceScreen } from '../screens/device';
import { SceneEditorScreen } from '../screens/mode';
import TabNavigator from './TabNavigator';
import { RootStackParamList } from './types';
import { colors } from '../theme';
import { useAuth } from '../contexts/AuthContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Auth screens that should redirect to Home if user is authenticated
const AUTH_SCREENS: (keyof RootStackParamList)[] = ['Login', 'Signup', 'ForgotPassword', 'Success'];

// Protected screens that require authentication
const PROTECTED_SCREENS: (keyof RootStackParamList)[] = ['Home', 'MainTabs'];

// 🔧 DEVELOPMENT: Set to true to disable auth redirects
const BYPASS_AUTH_REDIRECTS = false;

const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const isRedirectingRef = useRef(false);

  // Handle navigation state changes and auth redirects
  const handleNavigationStateChange = useCallback(() => {
    // Skip redirects in development mode
    if (BYPASS_AUTH_REDIRECTS) {
      return;
    }

    if (isLoading || !navigationRef.current || isRedirectingRef.current) {
      return;
    }

    const currentRoute = navigationRef.current.getCurrentRoute();
    if (!currentRoute) {
      return;
    }

    const routeName = currentRoute.name as keyof RootStackParamList;

    // If authenticated and on auth screen, redirect to Home
    if (isAuthenticated && AUTH_SCREENS.includes(routeName)) {
      isRedirectingRef.current = true;
      navigationRef.current.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
      setTimeout(() => {
        isRedirectingRef.current = false;
      }, 100);
      return;
    }

    // If not authenticated and on protected screen, redirect to Login
    if (!isAuthenticated && PROTECTED_SCREENS.includes(routeName)) {
      isRedirectingRef.current = true;
      navigationRef.current.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
      setTimeout(() => {
        isRedirectingRef.current = false;
      }, 100);
      return;
    }
  }, [isAuthenticated, isLoading]);

  // Watch for auth state changes
  useEffect(() => {
    handleNavigationStateChange();
  }, [isAuthenticated, isLoading, handleNavigationStateChange]);

  // Determine initial route based on auth state
  const getInitialRouteName = (): keyof RootStackParamList => {
    // In development mode, allow navigating to any screen
    if (BYPASS_AUTH_REDIRECTS) {
      return 'MainTabs'; // Default to MainTabs when bypassing auth
    }
    if (isLoading) {
      return 'Login'; // Default while loading
    }
    return isAuthenticated ? 'MainTabs' : 'Login';
  };

  return (
    <NavigationContainer ref={navigationRef} onStateChange={handleNavigationStateChange}>
      <Stack.Navigator
        initialRouteName={getInitialRouteName()}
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
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Signup"
          component={SignupScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
          options={{
            title: '',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="Success"
          component={SuccessScreen}
          options={{
            headerShown: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: 'Home',
          }}
        />
        <Stack.Screen
          name="HygieneAgentOverview"
          component={HygieneAgentOverviewScreen}
          options={{
            title: 'Hygiene Agent',
          }}
        />
        <Stack.Screen
          name="HygieneAgentSettings"
          component={HygieneAgentSettingsScreen}
          options={{
            title: 'Agent Settings',
          }}
        />
        <Stack.Screen
          name="AgentPermissions"
          component={AgentPermissionsScreen}
          options={{
            title: 'Permissions',
          }}
        />
        <Stack.Screen
          name="TestHygieneAgent"
          component={TestHygieneAgentScreen}
          options={{
            title: 'Test Agent',
          }}
        />
        <Stack.Screen
          name="AvatarSettings"
          component={AvatarSettingsScreen}
          options={{
            title: 'Your Avatar',
          }}
        />
        <Stack.Screen
          name="AddGateway"
          component={AddGatewayScreen}
          options={{
            title: 'Add Gateway',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="AddArea"
          component={AddAreaScreen}
          options={{
            title: 'Add Area',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="Device"
          component={DeviceScreen}
          options={({ route }) => ({
            title: route.params.areaName,
            headerBackTitle: 'Back',
          })}
        />
        <Stack.Screen
          name="EditDevice"
          component={EditDeviceScreen}
          options={{
            title: 'Edit device',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="SelectDeviceType"
          component={SelectDeviceTypeScreen}
          options={{
            title: 'Add device',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="AddDeviceForm"
          component={AddDeviceFormScreen}
          options={({ route }) => ({
            title: route.params.deviceTypeName,
            headerBackTitle: 'Back',
          })}
        />
        <Stack.Screen
          name="SceneEditor"
          component={SceneEditorScreen}
          options={{
            title: 'Scene',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="MainTabs"
          component={TabNavigator}
          options={{
            headerShown: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
