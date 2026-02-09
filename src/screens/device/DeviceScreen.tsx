import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDevices } from '../../contexts/DeviceContext';
import { RootStackParamList } from '../../navigation/types';

type DeviceScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Device'>;
  route: RouteProp<RootStackParamList, 'Device'>;
};

const DeviceScreen: React.FC<DeviceScreenProps> = ({ route }) => {
  const { areaId, areaName } = route.params;
  const { getDevicesByAreaId } = useDevices();
  const devices = getDevicesByAreaId(areaId);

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
            Add devices to this area. You can add and manage them here.
          </Text>
          <TouchableOpacity
            className="bg-red-800 h-14 rounded-xl justify-center items-center px-8"
            activeOpacity={0.8}
          >
            <Text className="text-base font-semibold text-white">Add device</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {devices.map((d) => (
            <View
              key={d.id}
              className="flex-row items-center justify-between py-4 border-b border-gray-100"
            >
              <Text className="text-base font-medium text-gray-900">{d.name}</Text>
              <Ionicons name="chevron-forward" size={20} color="#9B9B9B" />
            </View>
          ))}
          <TouchableOpacity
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
