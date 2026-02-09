import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import Input from '../../components/ui/Input';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { RootStackParamList } from '../../navigation/types';

type AddAreaScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddArea'>;
  route: RouteProp<RootStackParamList, 'AddArea'>;
};

const AddAreaScreen: React.FC<AddAreaScreenProps> = ({ navigation }) => {
  const { selectedGateway } = useGateways();
  const { addArea } = useAreas();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter an area name');
      return;
    }
    if (!selectedGateway) {
      setError('No gateway selected');
      return;
    }
    setLoading(true);
    try {
      await addArea(trimmedName, selectedGateway.id);
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add area');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-white"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {selectedGateway && (
          <Text className="text-sm text-gray-500 mb-4">Adding area to: {selectedGateway.name}</Text>
        )}
        <Input
          label="Area name"
          placeholder="e.g. Living Room, Kitchen"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        {error && (
          <Text className="text-sm text-red-600 mb-4">{error}</Text>
        )}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading}
          className="bg-red-800 h-14 rounded-xl justify-center items-center mt-4"
          activeOpacity={0.8}
        >
          <Text className="text-base font-semibold text-white">
            {loading ? 'Adding…' : 'Add Area'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddAreaScreen;
