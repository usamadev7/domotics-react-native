import React from 'react';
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
  // Male agent only for now (avatar ID configured); open directly to talk
  const selectedGender: AgentGender = 'male';

  const handleClose = () => {
    onClose();
  };

  return (
    <Modal visible={visible} onClose={handleClose} showCloseButton={true} fullScreen={true}>
      <HeyGenSession gender={selectedGender} onClose={handleClose} />
    </Modal>
  );
};

export default AgentInteractionModal;
