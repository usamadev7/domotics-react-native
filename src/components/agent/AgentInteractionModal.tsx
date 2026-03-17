import React from 'react';
import Modal from '../ui/Modal';
import HeyGenSession from './HeyGenSession';
import LiveAvatarSession from './LiveAvatarSession';
import { AgentGender } from '../../constants/heygen';
import { LIVEAVATAR_CONFIG } from '../../constants/liveavatar';

/** Use LiveAvatar when API key and at least one avatar ID are set (HeyGen Interactive Avatar sunsets Mar 2026). */
const useLiveAvatar =
  !!LIVEAVATAR_CONFIG.API_KEY &&
  !!(LIVEAVATAR_CONFIG.AVATAR_IDS.MALE || LIVEAVATAR_CONFIG.AVATAR_IDS.FEMALE);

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
  const selectedGender: AgentGender = 'male';

  const handleClose = () => {
    onClose();
  };

  return (
    <Modal visible={visible} onClose={handleClose} showCloseButton={true} fullScreen={true}>
      {useLiveAvatar ? (
        <LiveAvatarSession gender={selectedGender} onClose={handleClose} />
      ) : (
        <HeyGenSession gender={selectedGender} onClose={handleClose} />
      )}
    </Modal>
  );
};

export default AgentInteractionModal;
