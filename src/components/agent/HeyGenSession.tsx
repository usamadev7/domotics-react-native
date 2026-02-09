import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { AgentGender } from '../../constants/heygen';

interface HeyGenSessionProps {
  gender: AgentGender;
  onClose: () => void;
}

/**
 * Placeholder for HeyGen / LiveKit avatar session.
 * Native LiveKit linking is skipped for now; will be restored later.
 */
const HeyGenSession: React.FC<HeyGenSessionProps> = ({ gender, onClose }) => {
  return (
    <View className="items-center py-8 px-4">
      <View className="w-24 h-24 rounded-full bg-[#A61E1D] justify-center items-center mb-6">
        <Text className="text-4xl">{gender === 'male' ? '👨' : '👩'}</Text>
      </View>
      <Text className="text-lg font-semibold text-gray-900 mb-2">
        {gender === 'male' ? 'Male Agent' : 'Female Agent'}
      </Text>
      <Text className="text-base text-gray-600 text-center mb-6">
        HeyGen voice avatar is disabled for now. We’ll bring it back in a later update.
      </Text>
      <TouchableOpacity
        onPress={onClose}
        className="bg-[#A61E1D] px-6 py-3 rounded-lg active:opacity-80"
      >
        <Text className="text-white font-medium">Close</Text>
      </TouchableOpacity>
    </View>
  );
};

export default HeyGenSession;
