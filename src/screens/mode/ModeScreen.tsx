import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';
import { useGateways } from '../../contexts/GatewayContext';
import { useScenes } from '../../contexts/SceneContext';
import { useDevices } from '../../contexts/DeviceContext';
import { getStoredHuaweiCredentials, runSceneWithHuaweiSync } from '../../services/huaweiSmartApi';

type ModeScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Mode'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const dayLabel: Record<string, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

const ModeScreen: React.FC<ModeScreenProps> = ({ navigation }) => {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const { selectedGateway } = useGateways();
  const { getScenesByGatewayId } = useScenes();
  const { devices, setDevicePower } = useDevices();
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

  const scenes = selectedGateway ? getScenesByGatewayId(selectedGateway.id) : [];

  const formatSchedule = (schedule?: { days: string[]; time: string }) => {
    if (!schedule || !schedule.days?.length || !schedule.time) return 'No schedule';
    const labels = schedule.days.map((d) => dayLabel[d] ?? d).join(', ');
    return `${labels} • ${schedule.time}`;
  };

  const handleAddScene = () => {
    rootNav?.navigate('SceneEditor');
  };

  const handleEditScene = (sceneId: string) => {
    rootNav?.navigate('SceneEditor', { sceneId });
  };

  const handleRunScene = async (scene: {
    deviceIds: string[];
    actions: Record<string, { power: boolean }>;
  }) => {
    try {
      await runSceneWithHuaweiSync({
        scene,
        devices,
        setDevicePower,
        selectedGateway,
        getCredentials: getStoredHuaweiCredentials,
      });
      Alert.alert('Scene executed', 'Devices were updated.');
    } catch (_) {
      Alert.alert('Failed to run scene', 'Please try again.');
    }
  };

  if (!selectedGateway) {
    return (
      <>
        <ScrollView className="flex-1 bg-white">
          <View className="flex-1 justify-center items-center px-6 py-12">
            <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
              <Ionicons name="settings-outline" size={40} color="#6B6B6B" />
            </View>
            <Text className="text-lg font-semibold text-gray-900 mb-2">No gateway selected</Text>
            <Text className="text-base text-gray-600 text-center max-w-xs">
              Select a gateway in the Gateway tab. Mode is separate for each gateway.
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

  if (scenes.length === 0) {
    return (
      <>
        <ScrollView className="flex-1 bg-white">
          <View className="flex-1 justify-center items-center px-6 py-12">
            <Text className="text-sm text-gray-500 mb-2">Mode for: {selectedGateway.name}</Text>
            <View className="items-center mb-8">
              <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
                <Ionicons name="settings-outline" size={40} color="#6B6B6B" />
              </View>
              <Text className="text-2xl font-semibold text-gray-900 mb-2">No Scenes</Text>
              <Text className="text-base text-gray-600 text-center max-w-xs">
                Create scenes to control multiple devices with a single action for this gateway.
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleAddScene}
              className="bg-red-800 h-14 rounded-xl justify-center items-center px-6 w-full max-w-xs"
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">Add Scene</Text>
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
      <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 24, paddingBottom: 40 }}>
        <Text className="text-sm text-gray-500 mb-1">Scenes for: {selectedGateway.name}</Text>
        <Text className="text-lg font-semibold text-gray-900 mb-4">All scenes</Text>
        <Text className="text-sm text-gray-600 mb-4">
          Run a scene instantly, or edit to change devices, actions, and scheduling.
        </Text>

        {scenes.map((scene) => (
          <View
            key={scene.id}
            className="py-4 px-4 mb-3 rounded-xl border-2 border-gray-200 bg-white"
          >
            <View className="flex-row items-start justify-between">
              <View className="flex-1 mr-3">
                <Text className="text-base font-semibold text-gray-900">{scene.name}</Text>
                <Text className="text-sm text-gray-500 mt-1">
                  {formatSchedule(scene.schedule)} • {scene.deviceIds.length} device{scene.deviceIds.length === 1 ? '' : 's'}
                </Text>
              </View>
              <Ionicons name="flash-outline" size={20} color="#6B6B6B" />
            </View>

            <View className="flex-row mt-4">
              <TouchableOpacity
                onPress={() => handleRunScene(scene)}
                className="flex-1 bg-red-800 h-12 rounded-xl justify-center items-center"
                activeOpacity={0.8}
              >
                <Text className="text-sm font-semibold text-white">Run</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleEditScene(scene.id)}
                className="flex-1 ml-3 h-12 rounded-xl border-2 border-gray-200 justify-center items-center"
                activeOpacity={0.8}
              >
                <Text className="text-sm font-semibold text-gray-900">Edit</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <TouchableOpacity
          onPress={handleAddScene}
          className="mt-2 h-14 rounded-xl border-2 border-dashed border-gray-300 flex-row justify-center items-center"
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle-outline" size={24} color="#6B6B6B" />
          <Text className="text-base font-medium text-gray-600 ml-2">Add Scene</Text>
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

export default ModeScreen;
