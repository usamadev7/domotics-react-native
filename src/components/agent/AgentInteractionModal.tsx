import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import Modal from '../ui/Modal';
import HeyGenSession from './HeyGenSession';
import LiveAvatarSession from './LiveAvatarSession';
import { AgentGender } from '../../constants/heygen';
import { LIVEAVATAR_CONFIG } from '../../constants/liveavatar';
import { storage } from '../../utils/storage';

const AVATAR_STORAGE_KEY = 'selected_avatar';

/** Use LiveAvatar when API key and at least one avatar ID are set (HeyGen Interactive Avatar sunsets Mar 2026). */
const useLiveAvatar =
  !!LIVEAVATAR_CONFIG.API_KEY &&
  !!(LIVEAVATAR_CONFIG.AVATAR_IDS.MALE || LIVEAVATAR_CONFIG.AVATAR_IDS.FEMALE);

function parseSavedGender(saved: string | null): AgentGender {
  if (saved === 'male' || saved === 'female') return saved;
  return 'male';
}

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

  useEffect(() => {
    if (!visible) {
      setSelectedGender(null);
      return;
    }
    const loadSavedAvatar = async () => {
      try {
        const saved = await storage.getItem(AVATAR_STORAGE_KEY);
        setSelectedGender(parseSavedGender(saved));
      } catch {
        setSelectedGender('male');
      }
    };
    loadSavedAvatar();
  }, [visible]);

  const handleClose = () => {
    onClose();
  };

  const genderReady = selectedGender !== null;

  return (
    <Modal visible={visible} onClose={handleClose} showCloseButton={true} fullScreen={true}>
      {!genderReady ? (
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color="#A61E1D" />
          <Text className="text-gray-600 mt-3">Loading...</Text>
        </View>
      ) : useLiveAvatar ? (
        <LiveAvatarSession gender={selectedGender} onClose={handleClose} />
      ) : (
        <HeyGenSession gender={selectedGender} onClose={handleClose} />
      )}
    </Modal>
  );
};

export default AgentInteractionModal;
