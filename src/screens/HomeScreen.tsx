import React from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';

const HomeScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Here's Your {''}
        <Text style={styles.text2}>Domotics AI</Text> Assistant
      </Text>
      <Pressable style={styles.button}>
        <Text>Tap</Text>
      </Pressable>
      <ActivityIndicator size="large" color="white" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'crimson',
  },
  text: {
    fontSize: 20,

    color: 'white',
  },
  text2: {
    color: 'white',
    fontWeight: '600',
  },
  button: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 20,
  },
});

export default HomeScreen;
