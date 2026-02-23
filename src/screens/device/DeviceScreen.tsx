import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDevices } from '../../contexts/DeviceContext';
import { getDeviceTypeById } from '../../constants/deviceTypes';
import { RootStackParamList } from '../../navigation/types';

type DeviceScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Device'>;
  route: RouteProp<RootStackParamList, 'Device'>;
};

const DeviceScreen: React.FC<DeviceScreenProps> = ({ navigation, route }) => {
  const { areaId, areaName } = route.params;
  const { getDevicesByAreaId, setDevicePower } = useDevices();
  const devices = getDevicesByAreaId(areaId);

  const handleAddDevice = () => {
    navigation.navigate('SelectDeviceType', { areaId, areaName });
  };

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
                    setDevicePower(d.id, !d.isOn);
                  }}
                  className={`px-3 py-1.5 rounded-full mr-2 ${d.isOn ? 'bg-green-100' : 'bg-gray-200'}`}
                  activeOpacity={0.8}
                >
                  <Text className={`text-xs font-semibold ${d.isOn ? 'text-green-700' : 'text-gray-600'}`}>
                    {d.isOn ? 'ON' : 'OFF'}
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
