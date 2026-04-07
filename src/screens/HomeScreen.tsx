import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Sidebar from '../components/ui/Sidebar';
import AgentCard from '../components/agent/AgentCard';
import AgentInteractionModal from '../components/agent/AgentInteractionModal';
import { colors } from '../theme';
import { RootStackParamList, TabParamList } from '../navigation/types';
import { Gateway, useGateways } from '../contexts/GatewayContext';
import { Area, useAreas } from '../contexts/AreaContext';
import { Device, useDevices } from '../contexts/DeviceContext';

type HomeScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Home'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  /** First agent open after landing on Home (e.g. post-login): show welcome prompt from avatar. */
  const [welcomeOnConnect, setWelcomeOnConnect] = useState(true);
  const [addingDemo, setAddingDemo] = useState(false);
  const { gateways, selectedGatewayId, setGatewaysData } = useGateways();
  const { areas, setAreasData } = useAreas();
  const { devices, setDevicesData } = useDevices();

  const makeId = (prefix: string) =>
    `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  const handleAddDemoData = async () => {
    if (addingDemo) return;
    const alreadyHasDemo = gateways.some((g) =>
      g.name.toLowerCase().startsWith('demo gateway')
    );
    if (alreadyHasDemo) {
      Alert.alert('Demo data already added', 'You already have demo gateways in this app.');
      return;
    }

    setAddingDemo(true);
    try {
      const demoGateways: Gateway[] = [
        {
          id: makeId('gw'),
          name: 'Demo Gateway Alpha',
          gatewayId: 'ALPHA-001',
          password: '1234',
        },
        {
          id: makeId('gw'),
          name: 'Demo Gateway Beta',
          gatewayId: 'BETA-002',
          password: '1234',
        },
        {
          id: makeId('gw'),
          name: 'Demo Gateway Gamma',
          gatewayId: 'GAMMA-003',
          password: '1234',
        },
      ];

      const demoAreas: Area[] = [
        { id: makeId('area'), name: 'Living Room', gatewayId: demoGateways[0].id },
        { id: makeId('area'), name: 'Kitchen', gatewayId: demoGateways[0].id },
        { id: makeId('area'), name: 'Master Bedroom', gatewayId: demoGateways[1].id },
        { id: makeId('area'), name: 'Garage', gatewayId: demoGateways[1].id },
        { id: makeId('area'), name: 'Office', gatewayId: demoGateways[2].id },
        { id: makeId('area'), name: 'Garden', gatewayId: demoGateways[2].id },
      ];

      const byAreaName = Object.fromEntries(demoAreas.map((a) => [a.name, a.id]));
      const demoDevices: Device[] = [
        { id: makeId('device'), name: 'Main Light', areaId: byAreaName['Living Room'], deviceTypeId: 'light', isOn: true },
        { id: makeId('device'), name: 'TV', areaId: byAreaName['Living Room'], deviceTypeId: 'tv', isOn: false },
        { id: makeId('device'), name: 'Kitchen Switch', areaId: byAreaName['Kitchen'], deviceTypeId: 'switch', isOn: true },
        { id: makeId('device'), name: 'Air Purifier', areaId: byAreaName['Kitchen'], deviceTypeId: 'air_purifier', isOn: false },
        { id: makeId('device'), name: 'Bed Light', areaId: byAreaName['Master Bedroom'], deviceTypeId: 'light', isOn: false },
        { id: makeId('device'), name: 'Fan', areaId: byAreaName['Master Bedroom'], deviceTypeId: 'fan', isOn: true },
        { id: makeId('device'), name: 'Rolling Gate', areaId: byAreaName['Garage'], deviceTypeId: 'rolling_gate', isOn: false },
        { id: makeId('device'), name: 'Garage Light', areaId: byAreaName['Garage'], deviceTypeId: 'light', isOn: true },
        { id: makeId('device'), name: 'Office AC', areaId: byAreaName['Office'], deviceTypeId: 'air_condition', isOn: true },
        { id: makeId('device'), name: 'Projector', areaId: byAreaName['Office'], deviceTypeId: 'projector', isOn: false },
        { id: makeId('device'), name: 'Garden Light', areaId: byAreaName['Garden'], deviceTypeId: 'light', isOn: true },
        { id: makeId('device'), name: 'Water Sensor', areaId: byAreaName['Garden'], deviceTypeId: 'water_sensor', isOn: false },
      ];

      await setGatewaysData([...gateways, ...demoGateways], selectedGatewayId ?? demoGateways[0].id);
      await setAreasData([...areas, ...demoAreas]);
      await setDevicesData([...devices, ...demoDevices]);

      Alert.alert('Demo data added', '3 gateways, 6 areas, and 12 devices were added.');
    } catch (e) {
      Alert.alert(
        'Failed to add demo data',
        e instanceof Error ? e.message : 'Please try again.'
      );
    } finally {
      setAddingDemo(false);
    }
  };

  const sidebarOptions = [
    {
      id: 'avatar',
      label: 'Your Avatar',
      icon: '👤',
      onPress: () => navigation.navigate('AvatarSettings'),
    },
    // Add more options here as needed
  ];

  React.useEffect(() => {
    setModalVisible(true);
  }, []);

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
          onInteract={() => {
            setWelcomeOnConnect(false);
            setModalVisible(true);
          }}
        />

        <TouchableOpacity
          onPress={handleAddDemoData}
          className="mt-4 bg-[#A61E1D] h-12 rounded-xl justify-center items-center"
          activeOpacity={0.8}
          disabled={addingDemo}
        >
          <Text className="text-white font-semibold">
            {addingDemo ? 'Adding demo data...' : 'Add Demo Data'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Sidebar
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        options={sidebarOptions}
      />

      <AgentInteractionModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setWelcomeOnConnect(false);
        }}
        agentName="Hygiene Agent"
        welcomeOnConnect={welcomeOnConnect}
      />
    </>
  );
};

export default HomeScreen;
