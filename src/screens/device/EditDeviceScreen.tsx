import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../../components/ui/Input';
import Dropdown from '../../components/ui/Dropdown';
import { useDevices } from '../../contexts/DeviceContext';
import { getDeviceTypeById } from '../../constants/deviceTypes';
import { RootStackParamList } from '../../navigation/types';

type EditDeviceScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EditDevice'>;
  route: RouteProp<RootStackParamList, 'EditDevice'>;
};

const EditDeviceScreen: React.FC<EditDeviceScreenProps> = ({ navigation, route }) => {
  const { areaId, areaName, deviceRecordId } = route.params;
  const { devices, updateDevice } = useDevices();

  const device = devices.find((d) => d.id === deviceRecordId);
  const typeInfo = device ? getDeviceTypeById(device.deviceTypeId) : undefined;
  const isBulb = device?.deviceTypeId === 'light';

  const [name, setName] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [factory, setFactory] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!device) return;
    setName(device.name ?? '');
    setDeviceId(device.deviceId ?? '');
    setFactory(device.factory ?? '');
  }, [device]);

  useEffect(() => {
    navigation.setOptions({
      title: device ? `Edit ${device.name}` : 'Edit device',
    });
  }, [device, navigation]);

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

  const handleSave = async () => {
    setError(null);
    if (!device) {
      setError('Device not found.');
      return;
    }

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

    setSaving(true);
    try {
      await updateDevice(device.id, {
        name: trimmedName,
        deviceId: isBulb ? trimmedDeviceId : '',
        factory: isBulb ? factory : '',
      });
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.navigate('Device', { areaId, areaName });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const isSaveDisabled =
    saving ||
    !name.trim() ||
    (isBulb && (!deviceId.trim() || !factory.trim()));

  if (!device) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <Ionicons name="alert-circle-outline" size={42} color="#9B9B9B" />
        <Text className="text-lg font-semibold text-gray-900 mt-3">Device not found</Text>
        <Text className="text-base text-gray-600 mt-1 text-center">
          This device may have been removed or the list is still loading.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Device', { areaId, areaName })}
          className="mt-6 bg-red-800 h-12 rounded-xl justify-center items-center px-8"
          activeOpacity={0.8}
        >
          <Text className="text-white font-semibold">Back to devices</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
              name={(typeInfo?.icon ?? 'hardware-chip-outline') as any}
              size={36}
              color="#6B6B6B"
            />
          </View>
          <Text className="text-lg font-semibold text-gray-900">
            {typeInfo?.name ?? 'Device'}
          </Text>
          <Text className="text-sm text-gray-500 mt-1">Area: {areaName}</Text>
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
          onPress={handleSave}
          disabled={isSaveDisabled}
          className="bg-red-800 h-14 rounded-xl justify-center items-center mt-4"
          activeOpacity={0.8}
        >
          <Text className="text-base font-semibold text-white">
            {saving ? 'Saving…' : 'Save changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditDeviceScreen;

