import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Sidebar from '../components/ui/Sidebar';
import AgentCard from '../components/agent/AgentCard';
import AgentInteractionModal from '../components/agent/AgentInteractionModal';
import { colors, spacing, borderRadius, fontSize, fontFamily, Shadows } from '../theme';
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
  ];

  React.useEffect(() => {
    setModalVisible(true);
  }, []);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => setSidebarVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[colors.accentWashStrong, colors.accentWash]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroEyebrow}>Smart home</Text>
          <Text style={styles.heroTitle}>Welcome home</Text>
          <Text style={styles.heroSubtitle}>
            Your AI assistant and devices in one place
          </Text>
        </LinearGradient>

        <AgentCard
          agentName="Hygiene Agent"
          helperText="Voice control for lights, scenes, and home status"
          onInteract={() => {
            setWelcomeOnConnect(false);
            setModalVisible(true);
          }}
        />

        <TouchableOpacity
          onPress={handleAddDemoData}
          style={[styles.demoBtn, addingDemo && styles.demoBtnDisabled]}
          activeOpacity={0.88}
          disabled={addingDemo}
        >
          <Ionicons name="flask-outline" size={20} color={colors.primary} />
          <Text style={styles.demoBtnText}>
            {addingDemo ? 'Adding demo data…' : 'Load demo home data'}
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screenMuted,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerIconBtn: {
    marginRight: spacing.md,
    padding: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.card,
    ...Shadows.sm,
  },
  hero: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accentWashStrong,
  },
  heroEyebrow: {
    fontSize: fontSize.xs,
    fontFamily: fontFamily.semibold,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: spacing.sm,
  },
  heroTitle: {
    fontSize: fontSize.xxxl,
    fontFamily: fontFamily.semibold,
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  demoBtn: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 52,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.accentWashStrong,
    borderStyle: 'dashed',
    ...Shadows.sm,
  },
  demoBtnDisabled: {
    opacity: 0.6,
  },
  demoBtnText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.primary,
  },
});

export default HomeScreen;
