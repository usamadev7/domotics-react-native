import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { useDevices } from '../../contexts/DeviceContext';
import type { Area } from '../../contexts/AreaContext';
import { syncHuaweiGatewayAreasAndBulbs } from '../../services/huaweiSmartApi';

type AreaScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Area'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const AreaScreen: React.FC<AreaScreenProps> = ({ navigation }) => {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncedGatewayIdsRef = useRef<Set<string>>(new Set());
  const { selectedGateway } = useGateways();
  const { areas: allAreas, getAreasByGatewayId, setAreasData } = useAreas();
  const { devices: allDevices, setDevicesData } = useDevices();
  const rootNav = navigation.getParent() as NativeStackNavigationProp<RootStackParamList> | undefined;

  const areas = selectedGateway ? getAreasByGatewayId(selectedGateway.id) : [];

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

  const handleAddArea = () => {
    rootNav?.navigate('AddArea');
  };

  const handleAreaPress = (area: Area) => {
    rootNav?.navigate('Device', { areaId: area.id, areaName: area.name });
  };

  useEffect(() => {
    const run = async () => {
      if (!selectedGateway) return;
      if (isSyncing) return;
      if (syncedGatewayIdsRef.current.has(selectedGateway.id)) return;

      setIsSyncing(true);
      setSyncError(null);
      try {
        const previousPowerByDeviceId = Object.fromEntries(
          allDevices
            .filter((d) => d.deviceTypeId === 'light' && !!d.deviceId)
            .map((d) => [String(d.deviceId), !!d.isOn])
        );
        const synced = await syncHuaweiGatewayAreasAndBulbs({
          localGatewayId: selectedGateway.id,
          hostId: selectedGateway.gatewayId,
          previousPowerByDeviceId,
        });

        const nextAreas = [
          ...allAreas.filter((a) => a.gatewayId !== selectedGateway.id),
          ...synced.areas,
        ];
        await setAreasData(nextAreas);

        const nextDevices = [
          ...allDevices.filter((d) => !d.id.startsWith(`device_hw_${selectedGateway.id}_`)),
          ...synced.devices,
        ];
        await setDevicesData(nextDevices);

        syncedGatewayIdsRef.current.add(selectedGateway.id);
      } catch (error) {
        setSyncError(
          error instanceof Error ? error.message : 'Failed to sync areas and devices.'
        );
      } finally {
        setIsSyncing(false);
      }
    };

    run();
  }, [selectedGateway, isSyncing, allAreas, allDevices, setAreasData, setDevicesData]);

  if (!selectedGateway) {
    return (
      <>
        <ScrollView className="flex-1 bg-white">
          <View className="flex-1 justify-center items-center px-6 py-12">
            <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
              <Ionicons name="location-outline" size={40} color="#6B6B6B" />
            </View>
            <Text className="text-lg font-semibold text-gray-900 mb-2">No gateway selected</Text>
            <Text className="text-base text-gray-600 text-center max-w-xs">
              Select a gateway in the Gateway tab. Area is separate for each gateway.
            </Text>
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

  if (areas.length === 0) {
    return (
      <>
        <ScrollView className="flex-1 bg-white">
          <View className="flex-1 justify-center items-center px-6 py-12">
            <Text className="text-sm text-gray-500 mb-2">Area for: {selectedGateway.name}</Text>
            {isSyncing && (
              <Text className="text-sm text-gray-500 mb-2">
                Syncing areas and bulb devices from gateway...
              </Text>
            )}
            <View className="items-center mb-8">
              <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
                <Ionicons name="location-outline" size={40} color="#6B6B6B" />
              </View>
              <Text className="text-2xl font-semibold text-gray-900 mb-2">No Areas</Text>
              <Text className="text-base text-gray-600 text-center max-w-xs">
                Create areas to organize your smart home devices. Tap an area to manage its devices.
              </Text>
              {syncError && (
                <Text className="text-sm text-red-600 text-center mt-3 max-w-xs">{syncError}</Text>
              )}
            </View>
            <TouchableOpacity
              onPress={handleAddArea}
              className="bg-red-800 h-14 rounded-xl justify-center items-center px-6 w-full max-w-xs"
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">Add Area</Text>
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
        <Text className="text-sm text-gray-500 mb-1">Area for: {selectedGateway.name}</Text>
        <Text className="text-lg font-semibold text-gray-900 mb-4">All areas</Text>
        <Text className="text-sm text-gray-600 mb-4">
          Tap an area to view and add devices.
        </Text>
        {areas.map((area) => (
          <TouchableOpacity
            key={area.id}
            onPress={() => handleAreaPress(area)}
            activeOpacity={0.8}
            className="flex-row items-center justify-between py-4 px-4 mb-3 rounded-xl border-2 border-gray-200 bg-white"
          >
            <Text className="text-base font-semibold text-gray-900">{area.name}</Text>
            <Ionicons name="chevron-forward" size={22} color="#6B6B6B" />
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={handleAddArea}
          className="mt-4 h-14 rounded-xl border-2 border-dashed border-gray-300 flex-row justify-center items-center"
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle-outline" size={24} color="#6B6B6B" />
          <Text className="text-base font-medium text-gray-600 ml-2">Add Area</Text>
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

export default AreaScreen;
