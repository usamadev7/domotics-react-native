import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Sidebar from '../components/ui/Sidebar';
import AgentCard from '../components/agent/AgentCard';
import AgentInteractionModal from '../components/agent/AgentInteractionModal';
import { colors } from '../theme';
import { RootStackParamList, TabParamList } from '../navigation/types';

type HomeScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Home'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const sidebarOptions = [
    {
      id: 'avatar',
      label: 'Your Avatar',
      icon: '👤',
      onPress: () => navigation.navigate('AvatarSettings'),
    },
    // Add more options here as needed
  ];

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          className="mr-4 p-1"
          onPress={() => setSidebarVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  return (
    <>
      <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 24 }}>
        <View className="mb-8">
          <Text className="text-3xl font-semibold text-gray-900 mb-2">Welcome Home</Text>
          <Text className="text-base text-gray-600">
            Manage your smart home devices and agents
          </Text>
        </View>

        {/* HeyGen Agent Card */}
        <AgentCard
          agentName="Hygiene Agent"
          helperText="Get help with your smart home hygiene tasks"
          onInteract={() => setModalVisible(true)}
        />
      </ScrollView>

      <Sidebar
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        options={sidebarOptions}
      />

      <AgentInteractionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        agentName="Hygiene Agent"
      />
    </>
  );
};

export default HomeScreen;
