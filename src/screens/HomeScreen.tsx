import React from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';

const HomeScreen = () => {
  console.log('HomeScreen rendering...');

  return (
    <View className="flex-1 justify-center items-center bg-red-600">
      <View className="mb-4">
        <Text className="text-2xl font-bold text-white text-center">
          Here's Your Domotics AI Assistant
        </Text>
      </View>

      <Pressable className="bg-white px-6 py-3 rounded-xl my-4">
        <Text className="text-lg font-semibold text-gray-900">Tap Me</Text>
      </Pressable>

      <View className="mt-4">
        <ActivityIndicator size="large" color="white" />
      </View>
    </View>
  );
};

export default HomeScreen;
