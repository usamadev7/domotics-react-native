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
import { it } from '../locale/it';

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
                title: it.nav.home,
              }}
            />
            <Stack.Screen
              name="HygieneAgentOverview"
              component={HygieneAgentOverviewScreen}
              options={{
                title: it.nav.hygieneAgent,
              }}
            />
            <Stack.Screen
              name="HygieneAgentSettings"
              component={HygieneAgentSettingsScreen}
              options={{
                title: it.nav.agentSettings,
              }}
            />
            <Stack.Screen
              name="AgentPermissions"
              component={AgentPermissionsScreen}
              options={{
                title: it.nav.permissions,
              }}
            />
            <Stack.Screen
              name="TestHygieneAgent"
              component={TestHygieneAgentScreen}
              options={{
                title: it.nav.testAgent,
              }}
            />
            <Stack.Screen
              name="AvatarSettings"
              component={AvatarSettingsScreen}
              options={{
                title: it.nav.yourAvatar,
              }}
            />
            <Stack.Screen
              name="AddGateway"
              component={AddGatewayScreen}
              options={{
                title: it.nav.addGateway,
                headerBackTitle: it.nav.back,
              }}
            />
            <Stack.Screen
              name="AddArea"
              component={AddAreaScreen}
              options={{
                title: it.nav.addArea,
                headerBackTitle: it.nav.back,
              }}
            />
            <Stack.Screen
              name="Device"
              component={DeviceScreen}
              options={({ route }) => ({
                title: route.params.areaName,
                headerBackTitle: it.nav.back,
              })}
            />
            <Stack.Screen
              name="EditDevice"
              component={EditDeviceScreen}
              options={{
                title: it.nav.editDevice,
                headerBackTitle: it.nav.back,
              }}
            />
            <Stack.Screen
              name="SelectDeviceType"
              component={SelectDeviceTypeScreen}
              options={{
                title: it.nav.addDevice,
                headerBackTitle: it.nav.back,
              }}
            />
            <Stack.Screen
              name="AddDeviceForm"
              component={AddDeviceFormScreen}
              options={({ route }) => ({
                title: route.params.deviceTypeName,
                headerBackTitle: it.nav.back,
              })}
            />
            <Stack.Screen
              name="SceneEditor"
              component={SceneEditorScreen}
              options={{
                title: it.nav.scene,
                headerBackTitle: it.nav.back,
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
                headerBackTitle: it.nav.back,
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
