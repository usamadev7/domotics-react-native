import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';
import { useGateways } from '../../contexts/GatewayContext';

type ModeScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Mode'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const ModeScreen: React.FC<ModeScreenProps> = ({ navigation }) => {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const { selectedGateway } = useGateways();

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

  return (
    <>
      <ScrollView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-6 py-12">
          <Text className="text-sm text-gray-500 mb-2">Mode for: {selectedGateway.name}</Text>
          <View className="items-center mb-8">
            <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-4">
              <Ionicons name="settings-outline" size={40} color="#6B6B6B" />
            </View>
            <Text className="text-2xl font-semibold text-gray-900 mb-2">No Modes</Text>
            <Text className="text-base text-gray-600 text-center max-w-xs">
              Create modes to control multiple devices with a single action for this gateway
            </Text>
          </View>
          <TouchableOpacity
            className="bg-red-800 h-14 rounded-xl justify-center items-center px-6 w-full max-w-xs"
            activeOpacity={0.8}
          >
            <Text className="text-base font-semibold text-white">Add Mode</Text>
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
};

export default ModeScreen;
