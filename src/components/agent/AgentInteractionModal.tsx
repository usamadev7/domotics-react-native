import React from 'react';
import { View, Text } from 'react-native';
import Modal from '../ui/Modal';
import VoiceAnimation from './VoiceAnimation';

interface AgentInteractionModalProps {
  visible: boolean;
  onClose: () => void;
  agentName?: string;
}

const AgentInteractionModal: React.FC<AgentInteractionModalProps> = ({
  visible,
  onClose,
  agentName = 'Hygiene Agent',
}) => {
  return (
    <Modal visible={visible} onClose={onClose}>
      <View className="items-center py-6">
        {/* Larger avatar placeholder */}
        <View className="w-24 h-24 rounded-full bg-[#A61E1D] justify-center items-center mb-6">
          <Text className="text-4xl">🤖</Text>
        </View>

        {/* Voice animation */}
        <View className="mb-6">
          <VoiceAnimation size={80} color="#A61E1D" />
        </View>

        {/* Status text */}
        <Text className="text-lg font-semibold text-gray-900 mb-1">
          {agentName}
        </Text>
        <Text className="text-base text-gray-600">
          Listening...
        </Text>
      </View>
    </Modal>
  );
};

export default AgentInteractionModal;
