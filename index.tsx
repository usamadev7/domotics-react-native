import React, { useState, useEffect } from 'react';
import { registerRootComponent } from 'expo';
import { registerGlobals } from '@livekit/react-native';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

// Required for LiveKit/WebRTC (HeyGen interactive avatar voice)
registerGlobals();

// Register a root that loads App after mount so "main" is always registered first
function Root() {
  const [App, setApp] = useState<React.ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    import('./App')
      .then((m) => {
        if (!cancelled) setApp(() => m.default);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      });
    return () => { cancelled = true; };
  }, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>App failed to load</Text>
        <Text style={styles.message}>{error}</Text>
      </View>
    );
  }
  if (!App) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#A61E1D" />
      </View>
    );
  }
  return <App />;
}

registerRootComponent(Root);

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f2f2f2',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
});
