import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type VoiceControlState = 'idle' | 'listening' | 'speaking' | 'error';

interface VoiceControlsProps {
  state: VoiceControlState;
  onStop: () => void;
  onRetry?: () => void;
  error?: string | null;
}

const VoiceControls: React.FC<VoiceControlsProps> = ({
  state,
  onStop,
  onRetry,
  error,
}) => {
  const getStatusText = () => {
    switch (state) {
      case 'listening':
        return 'You’re live — avatar is listening';
      case 'speaking':
        return 'Avatar is speaking';
      case 'error':
        return error || 'Error occurred';
      default:
        return 'Ready';
    }
  };

  const getStatusColor = () => {
    switch (state) {
      case 'listening':
        return '#A61E1D';
      case 'speaking':
        return '#2E7D32';
      case 'error':
        return '#D32F2F';
      default:
        return '#6B6B6B';
    }
  };

  return (
    <View className="items-center mt-6">
      <Text
        className="text-base font-medium mb-4"
        style={{ color: getStatusColor() }}
      >
        {getStatusText()}
      </Text>

      {state === 'error' && onRetry && (
        <TouchableOpacity
          onPress={onRetry}
          className="bg-[#A61E1D] px-6 py-3 rounded-xl flex-row items-center mb-3"
          activeOpacity={0.8}
        >
          <Ionicons name="refresh" size={20} color="#FFFFFF" />
          <Text className="text-white font-semibold ml-2">Retry</Text>
        </TouchableOpacity>
      )}
      
      {state !== 'idle' && (
        <TouchableOpacity
          onPress={onStop}
          className="bg-[#A61E1D] px-6 py-3 rounded-xl flex-row items-center"
          activeOpacity={0.8}
        >
          <Ionicons name="stop" size={20} color="#FFFFFF" />
          <Text className="text-white font-semibold ml-2">Stop</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default VoiceControls;
