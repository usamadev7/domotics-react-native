import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../../components/ui/Input';
import Dropdown from '../../components/ui/Dropdown';
import { useDevices } from '../../contexts/DeviceContext';
import { getDeviceTypeById } from '../../constants/deviceTypes';
import { RootStackParamList } from '../../navigation/types';

type AddDeviceFormScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddDeviceForm'>;
  route: RouteProp<RootStackParamList, 'AddDeviceForm'>;
};

const AddDeviceFormScreen: React.FC<AddDeviceFormScreenProps> = ({ navigation, route }) => {
  const { areaId, areaName, deviceTypeId, deviceTypeName } = route.params;
  const { addDevice } = useDevices();
  const [name, setName] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [factory, setFactory] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deviceType = getDeviceTypeById(deviceTypeId);
  const isBulb = deviceTypeId === 'light';

  const factoryOptions = useMemo(
    () => [
      'Smart-HW',
      'Smart-HW1',
      'Smart-HW2',
      'Smart-HW3',
      'Smart-HW4',
      'Smart-HW5',
      'Smart-A',
      'Smart-B',
      'Smart-D',
      'Smart-R',
      'Smart-DB',
      'Smart-GLM',
      'Smart-LB',
      'Smart-ZHA',
      'Smart-Lock',
    ].map((v) => ({ label: v, value: v })),
    []
  );

  const handleSubmit = async () => {
    setError(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a device name');
      return;
    }
    const trimmedDeviceId = deviceId.trim();
    if (isBulb && !trimmedDeviceId) {
      setError('Please enter a device id');
      return;
    }
    if (isBulb && !factory.trim()) {
      setError('Please select a factory');
      return;
    }
    setLoading(true);
    try {
      await addDevice({
        name: trimmedName,
        areaId,
        deviceTypeId,
        deviceId: isBulb ? trimmedDeviceId : undefined,
        factory: isBulb ? factory : undefined,
      });
      // Return to the existing Device screen instead of pushing a new one.
      // Current stack is typically: Device -> SelectDeviceType -> AddDeviceForm
      // so pop(2) lands back on Device and keeps back navigation clean.
      if (navigation.canGoBack()) {
        navigation.pop(2);
      } else {
        navigation.navigate('Device', { areaId, areaName });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add device');
    } finally {
      setLoading(false);
    }
  };

  const isSubmitDisabled =
    loading ||
    !name.trim() ||
    (isBulb && (!deviceId.trim() || !factory.trim()));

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
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-3">
            <Ionicons
              name={(deviceType?.icon ?? 'hardware-chip-outline') as any}
              size={36}
              color="#6B6B6B"
            />
          </View>
          <Text className="text-lg font-semibold text-gray-900">{deviceTypeName}</Text>
          <Text className="text-sm text-gray-500 mt-1">Add to: {areaName}</Text>
        </View>
        <Input
          label="Device name"
          placeholder={isBulb ? 'e.g. Living room bulb' : 'e.g. Living room switch'}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        {isBulb && (
          <>
            <Input
              label="Device id"
              placeholder="e.g. 123456"
              value={deviceId}
              onChangeText={setDeviceId}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Dropdown
              label="Factory"
              options={factoryOptions}
              value={factory}
              onValueChange={setFactory}
              placeholder="Select factory"
            />
          </>
        )}
        {error && <Text className="text-sm text-red-600 mb-4">{error}</Text>}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitDisabled}
          className="bg-red-800 h-14 rounded-xl justify-center items-center mt-4"
          activeOpacity={0.8}
        >
          <Text className="text-base font-semibold text-white">
            {loading ? 'Adding…' : 'Add device'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddDeviceFormScreen;
