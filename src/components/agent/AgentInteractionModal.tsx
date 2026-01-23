import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Modal from '../ui/Modal';
import HeyGenSession from './HeyGenSession';
import { AgentGender } from '../../constants/heygen';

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
  const [selectedGender, setSelectedGender] = useState<AgentGender | null>(null);

  const handleClose = () => {
    setSelectedGender(null);
    onClose();
  };

  // Show agent selection if no gender selected
  if (!selectedGender) {
    return (
      <Modal visible={visible} onClose={handleClose}>
        <View className="py-6">
          <Text className="text-2xl font-semibold text-gray-900 mb-2 text-center">
            Select Agent
          </Text>
          <Text className="text-base text-gray-600 mb-6 text-center">
            Choose your preferred agent to interact with
          </Text>

          <View className="flex-row gap-4 justify-center">
            {/* Male Agent Option */}
            <TouchableOpacity
              onPress={() => setSelectedGender('male')}
              className="flex-1 bg-white border-2 border-gray-200 rounded-2xl p-6 items-center"
              activeOpacity={0.7}
            >
              <View className="w-20 h-20 rounded-full bg-blue-100 justify-center items-center mb-4">
                <Text className="text-4xl">👨</Text>
              </View>
              <Text className="text-lg font-semibold text-gray-900 mb-1">
                Male Agent
              </Text>
              <Text className="text-sm text-gray-600 text-center">
                Interact with male avatar
              </Text>
            </TouchableOpacity>

            {/* Female Agent Option */}
            <TouchableOpacity
              onPress={() => setSelectedGender('female')}
              className="flex-1 bg-white border-2 border-gray-200 rounded-2xl p-6 items-center"
              activeOpacity={0.7}
            >
              <View className="w-20 h-20 rounded-full bg-pink-100 justify-center items-center mb-4">
                <Text className="text-4xl">👩</Text>
              </View>
              <Text className="text-lg font-semibold text-gray-900 mb-1">
                Female Agent
              </Text>
              <Text className="text-sm text-gray-600 text-center">
                Interact with female avatar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  // Show HeyGen session when gender is selected
  return (
    <Modal visible={visible} onClose={handleClose} showCloseButton={false}>
      <HeyGenSession gender={selectedGender} onClose={handleClose} />
    </Modal>
  );
};

export default AgentInteractionModal;
