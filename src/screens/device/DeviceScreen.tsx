import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDevices } from '../../contexts/DeviceContext';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { getDeviceTypeById } from '../../constants/deviceTypes';
import { RootStackParamList } from '../../navigation/types';
import {
  controlHuaweiBulb,
  getStoredHuaweiCredentials,
  syncHuaweiGatewayAreasAndBulbs,
} from '../../services/huaweiSmartApi';

type DeviceScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Device'>;
  route: RouteProp<RootStackParamList, 'Device'>;
};

const DeviceScreen: React.FC<DeviceScreenProps> = ({ navigation, route }) => {
  const { areaId, areaName } = route.params;
  const { getDevicesByAreaId, setDevicePower, devices: allDevices, setDevicesData } = useDevices();
  const { selectedGateway } = useGateways();
  const { areas: allAreas, setAreasData } = useAreas();
  const devices = getDevicesByAreaId(areaId);
  const [updatingDeviceId, setUpdatingDeviceId] = React.useState<string | null>(null);

  const handleAddDevice = () => {
    navigation.navigate('SelectDeviceType', { areaId, areaName });
  };

  const refreshGatewaySync = React.useCallback(async (overridePowerByDeviceId?: Record<string, boolean>) => {
    if (!selectedGateway) return;
    const basePowerByDeviceId = Object.fromEntries(
      allDevices
        .filter((d) => d.deviceTypeId === 'light' && !!d.deviceId)
        .map((d) => [String(d.deviceId), !!d.isOn])
    );
    const previousPowerByDeviceId = {
      ...basePowerByDeviceId,
      ...(overridePowerByDeviceId ?? {}),
    };
    const synced = await syncHuaweiGatewayAreasAndBulbs({
      localGatewayId: selectedGateway.id,
      hostId: selectedGateway.gatewayId,
      previousPowerByDeviceId,
    });

    const nextAreas = [...allAreas.filter((a) => a.gatewayId !== selectedGateway.id), ...synced.areas];
    await setAreasData(nextAreas);

    const nextDevices = [
      ...allDevices.filter((d) => !d.id.startsWith(`device_hw_${selectedGateway.id}_`)),
      ...synced.devices,
    ];
    await setDevicesData(nextDevices);
  }, [selectedGateway, allDevices, allAreas, setAreasData, setDevicesData]);

  const handleToggleBulb = React.useCallback(
    async (deviceRecordId: string, nextIsOn: boolean, eleId?: string) => {
      if (!selectedGateway) {
        Alert.alert('No gateway selected', 'Please select a gateway first.');
        return;
      }
      if (!eleId) {
        Alert.alert('Missing device ID', 'This bulb cannot be controlled because device ID is missing.');
        return;
      }
      if (updatingDeviceId) return;

      setUpdatingDeviceId(deviceRecordId);
      try {
        const creds = await getStoredHuaweiCredentials();
        if (!creds?.userName) {
          throw new Error('User session not found. Please login again.');
        }

        await controlHuaweiBulb({
          hostId: selectedGateway.gatewayId,
          eleId,
          userName: creds.userName,
          turnOn: nextIsOn,
        });

        await setDevicePower(deviceRecordId, nextIsOn);
        await refreshGatewaySync({ [eleId]: nextIsOn });
      } catch (error) {
        Alert.alert(
          'Control failed',
          error instanceof Error ? error.message : 'Failed to control bulb.'
        );
      } finally {
        setUpdatingDeviceId(null);
      }
    },
    [selectedGateway, updatingDeviceId, setDevicePower, refreshGatewaySync]
  );

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 24 }}>
      <Text className="text-sm text-gray-500 mb-1">Devices in</Text>
      <Text className="text-xl font-semibold text-gray-900 mb-6">{areaName}</Text>

      {devices.length === 0 ? (
        <View className="items-center py-12">
          <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
            <Ionicons name="hardware-chip-outline" size={40} color="#6B6B6B" />
          </View>
          <Text className="text-lg font-semibold text-gray-900 mb-2">No devices yet</Text>
          <Text className="text-base text-gray-600 text-center max-w-xs mb-6">
            Add devices to this area. Click to select the device type, then name it.
          </Text>
          <TouchableOpacity
            onPress={handleAddDevice}
            className="bg-red-800 h-14 rounded-xl justify-center items-center px-8"
            activeOpacity={0.8}
          >
            <Text className="text-base font-semibold text-white">Add device</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {devices.map((d) => {
            const typeInfo = getDeviceTypeById(d.deviceTypeId);
            return (
              <TouchableOpacity
                key={d.id}
                onPress={() =>
                  navigation.navigate('EditDevice', {
                    areaId,
                    areaName,
                    deviceRecordId: d.id,
                  })
                }
                activeOpacity={0.8}
                className="flex-row items-center py-4 border-b border-gray-100"
              >
                <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-3">
                  <Ionicons
                    name={(typeInfo?.icon ?? 'hardware-chip-outline') as any}
                    size={22}
                    color="#6B6B6B"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-medium text-gray-900">{d.name}</Text>
                  {(typeInfo || d.factory || d.deviceId) && (
                    <Text className="text-sm text-gray-500" numberOfLines={2}>
                      {[
                        typeInfo?.name,
                        d.factory ? `Factory: ${d.factory}` : undefined,
                        d.deviceId ? `ID: ${d.deviceId}` : undefined,
                      ]
                        .filter(Boolean)
                        .join(' • ')}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation?.();
                    void handleToggleBulb(d.id, !d.isOn, d.deviceId);
                  }}
                  className={`px-3 py-1.5 rounded-full mr-2 ${
                    d.isOn ? 'bg-green-100' : 'bg-gray-200'
                  } ${updatingDeviceId === d.id ? 'opacity-50' : ''}`}
                  activeOpacity={0.8}
                  disabled={updatingDeviceId === d.id}
                >
                  <Text className={`text-xs font-semibold ${d.isOn ? 'text-green-700' : 'text-gray-600'}`}>
                    {updatingDeviceId === d.id ? '...' : d.isOn ? 'ON' : 'OFF'}
                  </Text>
                </TouchableOpacity>
                <Ionicons name="chevron-forward" size={20} color="#9B9B9B" />
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            onPress={handleAddDevice}
            className="mt-4 h-14 rounded-xl border-2 border-dashed border-gray-300 flex-row justify-center items-center"
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle-outline" size={24} color="#6B6B6B" />
            <Text className="text-base font-medium text-gray-600 ml-2">Add device</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
};

export default DeviceScreen;
