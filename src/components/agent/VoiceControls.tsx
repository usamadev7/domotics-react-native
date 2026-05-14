import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { it } from '../../locale/it';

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
  return (
    <View className="items-center mt-4">
      {state === 'error' && (
        <>
          <Text className="text-base font-medium mb-4 text-center px-2" style={{ color: '#D32F2F' }}>
            {error || it.voiceControls.errorGeneric}
          </Text>
          {onRetry && (
            <TouchableOpacity
              onPress={onRetry}
              className="bg-[#A61E1D] px-6 py-3 rounded-xl flex-row items-center mb-3"
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={20} color="#FFFFFF" />
              <Text className="text-white font-semibold ml-2">{it.voiceControls.retry}</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {state !== 'idle' && (
        <TouchableOpacity
          onPress={onStop}
          className="bg-[#A61E1D] px-6 py-3 rounded-xl flex-row items-center"
          activeOpacity={0.8}
        >
          <Ionicons name="stop" size={20} color="#FFFFFF" />
          <Text className="text-white font-semibold ml-2">{it.voiceControls.stop}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default VoiceControls;
