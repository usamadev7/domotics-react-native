import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { useDevices } from '../../contexts/DeviceContext';
import type { Gateway } from '../../contexts/GatewayContext';
import { syncHuaweiGatewayAreasAndBulbs } from '../../services/huaweiSmartApi';

type GatewayScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Gateway'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const GatewayScreen: React.FC<GatewayScreenProps> = ({ navigation }) => {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [syncingGatewayId, setSyncingGatewayId] = useState<string | null>(null);
  const { gateways, selectedGatewayId, setSelectedGatewayId } = useGateways();
  const { areas, setAreasData } = useAreas();
  const { devices, setDevicesData } = useDevices();

  const rootNav = navigation.getParent() as NativeStackNavigationProp<RootStackParamList> | undefined;

  const sidebarOptions = [
    {
      id: 'avatar',
      label: 'Your Avatar',
      icon: '👤',
      onPress: () => navigation.navigate('AvatarSettings'),
    },
  ];

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          className="mr-4 p-1"
          onPress={() => setSidebarVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={24} color="#111111" />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const handleAddGateway = () => {
    rootNav?.navigate('AddGateway');
  };

  const handleSelectGateway = async (gateway: Gateway) => {
    if (syncingGatewayId) return;
    setSyncingGatewayId(gateway.id);
    try {
      await setSelectedGatewayId(gateway.id);
      const previousPowerByDeviceId = Object.fromEntries(
        devices
          .filter((d) => d.deviceTypeId === 'light' && !!d.deviceId)
          .map((d) => [String(d.deviceId), !!d.isOn])
      );
      const synced = await syncHuaweiGatewayAreasAndBulbs({
        localGatewayId: gateway.id,
        hostId: gateway.gatewayId,
        previousPowerByDeviceId,
      });

      const nextAreas = [...areas.filter((a) => a.gatewayId !== gateway.id), ...synced.areas];
      await setAreasData(nextAreas);

      const nextDevices = [
        ...devices.filter((d) => !d.id.startsWith(`device_hw_${gateway.id}_`)),
        ...synced.devices,
      ];
      await setDevicesData(nextDevices);
    } catch (error) {
      Alert.alert(
        'Sync failed',
        error instanceof Error ? error.message : 'Unable to sync gateway areas/devices.'
      );
    } finally {
      setSyncingGatewayId(null);
    }
  };

  if (gateways.length === 0) {
    return (
      <>
        <ScrollView className="flex-1 bg-white">
          <View className="flex-1 justify-center items-center px-6 py-12">
            <View className="items-center mb-8">
              <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
                <Ionicons name="server-outline" size={40} color="#6B6B6B" />
              </View>
              <Text className="text-2xl font-semibold text-gray-900 mb-2">No Gateway</Text>
              <Text className="text-base text-gray-600 text-center max-w-xs">
                Add a gateway to start managing your smart home devices. Each gateway has its own
                Area and Mode.
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleAddGateway}
              className="bg-red-800 h-14 rounded-xl justify-center items-center px-6 w-full max-w-xs"
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">Add Gateway</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
        <Sidebar
          visible={sidebarVisible}
          onClose={() => setSidebarVisible(false)}
          options={sidebarOptions}
        />
      </>
    );
  }

  return (
    <>
      <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 24 }}>
        <Text className="text-lg font-semibold text-gray-900 mb-1">Select gateway</Text>
        <Text className="text-sm text-gray-600 mb-4">
          Area and Mode are separate for each gateway.
        </Text>
        {gateways.map((gw) => (
          <GatewayCard
            key={gw.id}
            gateway={gw}
            isSelected={selectedGatewayId === gw.id}
            isSyncing={syncingGatewayId === gw.id}
            onSelect={() => handleSelectGateway(gw)}
          />
        ))}
        <TouchableOpacity
          onPress={handleAddGateway}
          className="mt-4 h-14 rounded-xl border-2 border-dashed border-gray-300 justify-center items-center"
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle-outline" size={24} color="#6B6B6B" />
          <Text className="text-base font-medium text-gray-600 mt-1">Add Gateway</Text>
        </TouchableOpacity>
      </ScrollView>
      <Sidebar
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        options={sidebarOptions}
      />
    </>
  );
};

function GatewayCard({
  gateway,
  isSelected,
  isSyncing,
  onSelect,
}: {
  gateway: Gateway;
  isSelected: boolean;
  isSyncing: boolean;
  onSelect: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.8}
      className={`mb-3 p-4 rounded-xl border-2 ${
        isSelected ? 'border-red-800 bg-red-50' : 'border-gray-200 bg-white'
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-900">{gateway.name}</Text>
          <Text className="text-sm text-gray-500 mt-0.5">ID: {gateway.gatewayId}</Text>
          {isSyncing && (
            <Text className="text-xs text-gray-500 mt-1">Syncing areas and bulb devices...</Text>
          )}
        </View>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={24} color="#A61E1D" />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default GatewayScreen;
