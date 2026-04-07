import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import Input from '../../components/ui/Input';
import SecureInput from '../../components/ui/SecureInput';
import Button from '../../components/ui/Button';
import { useGateways } from '../../contexts/GatewayContext';
import { RootStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { commonScreen } from '../../theme/commonScreenStyles';

type AddGatewayScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddGateway'>;
  route: RouteProp<RootStackParamList, 'AddGateway'>;
};

const AddGatewayScreen: React.FC<AddGatewayScreenProps> = ({ navigation }) => {
  const { addGateway } = useGateways();
  const [name, setName] = useState('');
  const [gatewayId, setGatewayId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    const trimmedName = name.trim();
    const trimmedGatewayId = gatewayId.trim();
    const trimmedPassword = password.trim();

    if (!trimmedName) {
      setError('Please enter a gateway name');
      return;
    }
    if (!trimmedGatewayId) {
      setError('Please enter a gateway ID');
      return;
    }
    if (!trimmedPassword) {
      setError('Please enter a gateway password');
      return;
    }

    setLoading(true);
    try {
      await addGateway({
        name: trimmedName,
        gatewayId: trimmedGatewayId,
        password: trimmedPassword,
      });
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add gateway');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.screenMuted }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={commonScreen.scrollPad}
        keyboardShouldPersistTaps="handled"
      >
        <Text
          style={{
            fontSize: 16,
            color: colors.textSecondary,
            marginBottom: 24,
            lineHeight: 24,
          }}
        >
          Enter your gateway details. Each gateway has its own Area and Mode.
        </Text>

        <Input
          label="Gateway name"
          placeholder="e.g. Living Room Gateway"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        <Input
          label="Gateway ID"
          placeholder="Enter gateway ID"
          value={gatewayId}
          onChangeText={setGatewayId}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <SecureInput
          label="Gateway password"
          placeholder="Enter gateway password"
          value={password}
          onChangeText={setPassword}
        />

        {error && (
          <Text className="text-sm text-red-600 mb-4" testID="add-gateway-error">
            {error}
          </Text>
        )}

        <Button title="Add gateway" onPress={handleSubmit} loading={loading} style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddGatewayScreen;
