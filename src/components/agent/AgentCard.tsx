import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface AgentCardProps {
  agentName?: string;
  helperText?: string;
  onInteract: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({
  agentName = 'Hygiene Agent',
  helperText = 'Get help with your smart home hygiene tasks',
  onInteract,
}) => {
  return (
    <View className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
      <View className="flex-row items-center mb-4">
        {/* Avatar placeholder */}
        <View className="w-16 h-16 rounded-full bg-[#A61E1D] justify-center items-center mr-4">
          <Text className="text-2xl">🤖</Text>
        </View>
        <View className="flex-1">
          <Text className="text-xl font-semibold text-gray-900 mb-1">
            {agentName}
          </Text>
          <Text className="text-sm text-gray-600">
            {helperText}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={onInteract}
        className="bg-[#A61E1D] h-12 rounded-xl justify-center items-center mt-2"
        activeOpacity={0.8}
      >
        <Text className="text-base font-semibold text-white">
          Interact with Agent
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default AgentCard;
