import React from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
} from '@expo-google-fonts/poppins';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { RootNavigator } from './src/navigation';
import { colors } from './src/theme';
import { AuthProvider } from './src/contexts/AuthContext';
import { GatewayProvider } from './src/contexts/GatewayContext';
import { AreaProvider } from './src/contexts/AreaContext';
import { DeviceProvider } from './src/contexts/DeviceContext';
import { SceneProvider } from './src/contexts/SceneContext';
import SceneScheduler from './src/components/scene/SceneScheduler';
import HuaweiBootstrapSync from './src/components/sync/HuaweiBootstrapSync';

const App = () => {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <GatewayProvider>
        <AreaProvider>
          <DeviceProvider>
            <SceneProvider>
              <HuaweiBootstrapSync />
              <RootNavigator />
              <SceneScheduler />
              <StatusBar style="dark" />
            </SceneProvider>
          </DeviceProvider>
        </AreaProvider>
      </GatewayProvider>
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.screenMuted,
  },
});

export default App;
