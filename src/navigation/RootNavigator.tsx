import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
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
import { colors, fontFamily } from '../theme';
import { useAuth } from '../contexts/AuthContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isAuthenticated ? 'MainTabs' : 'Login'}
        screenOptions={{
          contentStyle: { backgroundColor: colors.screenMuted },
          headerStyle: {
            backgroundColor: colors.screenMuted,
          },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: {
            fontFamily: fontFamily.semibold,
            fontSize: 18,
            color: colors.textPrimary,
          },
          headerShadowVisible: false,
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen
              name="MainTabs"
              component={TabNavigator}
              options={{
                headerShown: false,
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
          </>
        ) : (
          <>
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
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
