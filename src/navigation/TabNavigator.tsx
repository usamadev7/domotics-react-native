import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import { GatewayScreen } from '../screens/gateway';
import { AreaScreen } from '../screens/area';
import { ModeScreen } from '../screens/mode';
import { VideoScreen } from '../screens/video';
import { TabParamList } from './types';
import { colors, fontFamily, Shadows } from '../theme';
import { it } from '../locale/it';

const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigator = () => {
  const insets = useSafeAreaInsets();
  const tabBarHeight = 58 + Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.screenMuted,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTitleStyle: {
          fontFamily: fontFamily.semibold,
          fontSize: 20,
          color: colors.textPrimary,
        },
        headerTintColor: colors.textPrimary,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
          height: tabBarHeight,
          ...Shadows.tabBar,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: fontFamily.medium,
          marginBottom: 4,
        },
        tabBarItemStyle: {
          paddingTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: it.nav.home,
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 32,
                borderRadius: 16,
                backgroundColor: focused ? colors.accentWashStrong : 'transparent',
              }}
            >
              <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Gateway"
        component={GatewayScreen}
        options={{
          title: it.nav.tabGateway,
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 32,
                borderRadius: 16,
                backgroundColor: focused ? colors.accentWashStrong : 'transparent',
              }}
            >
              <Ionicons name={focused ? 'server' : 'server-outline'} size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Area"
        component={AreaScreen}
        options={{
          title: it.nav.tabArea,
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 32,
                borderRadius: 16,
                backgroundColor: focused ? colors.accentWashStrong : 'transparent',
              }}
            >
              <Ionicons name={focused ? 'location' : 'location-outline'} size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Mode"
        component={ModeScreen}
        options={{
          title: it.nav.tabMode,
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 32,
                borderRadius: 16,
                backgroundColor: focused ? colors.accentWashStrong : 'transparent',
              }}
            >
              <Ionicons
                name={focused ? 'color-wand' : 'color-wand-outline'}
                size={size}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Video"
        component={VideoScreen}
        options={{
          title: it.nav.tabVideo,
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 32,
                borderRadius: 16,
                backgroundColor: focused ? colors.accentWashStrong : 'transparent',
              }}
            >
              <Ionicons name={focused ? 'videocam' : 'videocam-outline'} size={size} color={color} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
