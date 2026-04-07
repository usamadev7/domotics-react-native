import React from 'react';
import { View, Text, TouchableOpacity, Modal as RNModal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Shadows } from '../../theme';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  showCloseButton?: boolean;
  fullScreen?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  children,
  title,
  showCloseButton = true,
  fullScreen = false,
}) => {
  if (fullScreen) {
    return (
      <RNModal
        visible={visible}
        animationType="slide"
        onRequestClose={onClose}
        statusBarTranslucent
      >
        <View className="flex-1 bg-white">
          {showCloseButton && (
            <View className="absolute top-12 right-4 z-10">
              <TouchableOpacity
                onPress={onClose}
                className="w-10 h-10 rounded-full bg-gray-100 justify-center items-center"
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={22} color="#111111" />
              </TouchableOpacity>
            </View>
          )}
          <View className="flex-1 pt-14 pb-6">
            {children}
          </View>
        </View>
      </RNModal>
    );
  }

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-center items-center px-4"
        onPress={onClose}
      >
        <Pressable
          className="bg-white rounded-3xl w-full max-w-md"
          style={Shadows.lifted}
          onPress={(e) => e.stopPropagation()}
        >
          {(title || showCloseButton) && (
            <View className="flex-row items-center justify-between px-6 pt-6 pb-4">
              {title && (
                <Text className="text-2xl font-semibold text-gray-900 flex-1">
                  {title}
                </Text>
              )}
              {showCloseButton && (
                <TouchableOpacity
                  onPress={onClose}
                  className="w-10 h-10 rounded-full bg-gray-100 justify-center items-center"
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#111111" />
                </TouchableOpacity>
              )}
            </View>
          )}
          <View className="px-6 pb-6">
            {children}
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
};

export default Modal;
