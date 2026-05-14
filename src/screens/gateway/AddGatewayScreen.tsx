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
import { it } from '../../locale/it';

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
      setError(it.addGateway.errName);
      return;
    }
    if (!trimmedGatewayId) {
      setError(it.addGateway.errId);
      return;
    }
    if (!trimmedPassword) {
      setError(it.addGateway.errPwd);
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
      setError(e instanceof Error ? e.message : it.addGateway.errAdd);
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
          {it.addGateway.intro}
        </Text>

        <Input
          label={it.addGateway.nameLabel}
          placeholder={it.addGateway.namePh}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        <Input
          label={it.addGateway.idLabel}
          placeholder={it.addGateway.idPh}
          value={gatewayId}
          onChangeText={setGatewayId}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <SecureInput
          label={it.addGateway.passwordLabel}
          placeholder={it.addGateway.passwordPh}
          value={password}
          onChangeText={setPassword}
        />

        {error && (
          <Text className="text-sm text-red-600 mb-4" testID="add-gateway-error">
            {error}
          </Text>
        )}

        <Button title={it.addGateway.submit} onPress={handleSubmit} loading={loading} style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddGatewayScreen;
