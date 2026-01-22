import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SecureInput from '../../components/ui/SecureInput';

const VideoScreen = () => {
  const [mydomoticsKey, setMydomoticsKey] = useState('');
  const [mydomoticsCamId, setMydomoticsCamId] = useState('');

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 py-8">
        {/* CCTV Icon */}
        <View className="items-center mb-8">
          <View className="w-24 h-24 bg-gray-100 rounded-full justify-center items-center mb-4">
            <Ionicons name="videocam-outline" size={48} color="#6B6B6B" />
          </View>
        </View>

        {/* Input Fields */}
        <View className="mb-6">
          <SecureInput
            label="Mydomotics Key"
            value={mydomoticsKey}
            onChangeText={setMydomoticsKey}
            placeholder="Enter your Mydomotics key"
          />

          <SecureInput
            label="Mydomotics Cam ID"
            value={mydomoticsCamId}
            onChangeText={setMydomoticsCamId}
            placeholder="Enter your camera ID"
          />
        </View>

        {/* Access Button */}
        <TouchableOpacity
          className="bg-red-800 h-14 rounded-xl justify-center items-center"
          activeOpacity={0.8}
        >
          <Text className="text-base font-semibold text-white">Access Camera</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default VideoScreen;
