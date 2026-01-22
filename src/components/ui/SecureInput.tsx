import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SecureInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
}

const SecureInput: React.FC<SecureInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-sm font-medium text-gray-900 mb-2">{label}</Text>
      )}
      <View
        className={`flex-row items-center h-14 bg-gray-50 rounded-xl border-2 px-4 ${
          isFocused ? 'border-red-800 bg-white' : 'border-gray-200'
        } ${error ? 'border-red-600' : ''}`}
      >
        <TextInput
          className="flex-1 text-base text-gray-900 font-normal"
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9B9B9B"
          secureTextEntry={!isVisible}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        <TouchableOpacity
          onPress={() => setIsVisible(!isVisible)}
          className="ml-2 p-1"
          activeOpacity={0.7}
        >
          <Ionicons
            name={isVisible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color="#6B6B6B"
          />
        </TouchableOpacity>
      </View>
      {error && (
        <Text className="text-xs text-red-600 mt-1 font-normal">{error}</Text>
      )}
    </View>
  );
};

export default SecureInput;
