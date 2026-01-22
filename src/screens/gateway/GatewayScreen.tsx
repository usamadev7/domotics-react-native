import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';

type GatewayScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Gateway'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const GatewayScreen: React.FC<GatewayScreenProps> = ({ navigation }) => {
  const [sidebarVisible, setSidebarVisible] = useState(false);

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
            Add a gateway to start managing your smart home devices
          </Text>
        </View>

        <TouchableOpacity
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
};

export default GatewayScreen;
