import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import SecureInput from '../../components/ui/SecureInput';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';

type VideoScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Video'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const VideoScreen: React.FC<VideoScreenProps> = ({ navigation }) => {
  const [mydomoticsKey, setMydomoticsKey] = useState('');
  const [mydomoticsCamId, setMydomoticsCamId] = useState('');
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
      <View className="px-6 py-8">
        {/* CCTV Icon */}
        <View className="items-center mb-8">
          <View className="w-24 h-24 bg-gray-100 rounded-full justify-center items-center mb-4">
            <Ionicons name="videocam-outline" size={48} color="#6B6B6B" />
          </View>
        </View>

        {/* Input Fields */}
        <View className="mb-6">
          <SecureInput
            label="Mydomotics Key"
            value={mydomoticsKey}
            onChangeText={setMydomoticsKey}
            placeholder="Enter your Mydomotics key"
          />

          <SecureInput
            label="Mydomotics Cam ID"
            value={mydomoticsCamId}
            onChangeText={setMydomoticsCamId}
            placeholder="Enter your camera ID"
          />
        </View>

        {/* Access Button */}
        <TouchableOpacity
          className="bg-red-800 h-14 rounded-xl justify-center items-center"
          activeOpacity={0.8}
        >
          <Text className="text-base font-semibold text-white">Access Camera</Text>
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

export default VideoScreen;
