import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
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
import { colors, fontSize, fontFamily, spacing, borderRadius } from '../../theme';
import { commonScreen } from '../../theme/commonScreenStyles';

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
          style={commonScreen.headerGear}
          onPress={() => setSidebarVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={22} color={colors.textPrimary} />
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
        <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollCenter}>
          <View style={commonScreen.emptyWrap}>
            <View style={commonScreen.emptyIcon}>
              <Ionicons name="location-outline" size={40} color={colors.primary} />
            </View>
            <Text style={commonScreen.emptyTitle}>No gateway selected</Text>
            <Text style={commonScreen.emptyBody}>
              Choose a gateway in the Gateway tab. Areas are separate for each gateway.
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
        <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollCenter}>
          <Text style={[commonScreen.eyebrow, { alignSelf: 'center' }]}>
            Gateway · {selectedGateway.name}
          </Text>
          {isSyncing ? (
            <Text style={[styles.syncLine, { alignSelf: 'center' }]}>
              Syncing areas and devices…
            </Text>
          ) : null}
          <View style={commonScreen.emptyWrap}>
            <View style={commonScreen.emptyIcon}>
              <Ionicons name="location-outline" size={40} color={colors.primary} />
            </View>
            <Text style={commonScreen.emptyTitle}>No areas yet</Text>
            <Text style={commonScreen.emptyBody}>
              Create areas to organize devices. Tap an area to manage what is inside.
            </Text>
            {syncError ? <Text style={commonScreen.errorText}>{syncError}</Text> : null}
            <TouchableOpacity
              onPress={handleAddArea}
              style={[commonScreen.primaryCta, commonScreen.primaryCtaWide]}
              activeOpacity={0.88}
            >
              <Text style={commonScreen.primaryCtaText}>Add area</Text>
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
      <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollPad}>
        <Text style={commonScreen.eyebrow}>Gateway · {selectedGateway.name}</Text>
        <Text style={commonScreen.sectionTitle}>Areas</Text>
        <Text style={commonScreen.sectionHint}>Tap an area to view and add devices.</Text>
        {areas.map((area) => (
          <TouchableOpacity
            key={area.id}
            onPress={() => handleAreaPress(area)}
            activeOpacity={0.88}
            style={commonScreen.card}
          >
            <View style={commonScreen.cardRow}>
              <View style={styles.areaIcon}>
                <Ionicons name="grid-outline" size={22} color={colors.primary} />
              </View>
              <Text style={styles.areaName}>{area.name}</Text>
              <Ionicons name="chevron-forward" size={22} color={colors.textTertiary} />
            </View>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={handleAddArea}
          style={commonScreen.dashedAdd}
          activeOpacity={0.85}
        >
          <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
          <Text style={[commonScreen.dashedAddText, { color: colors.primary }]}>Add area</Text>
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

const styles = StyleSheet.create({
  syncLine: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  areaIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accentWash,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  areaName: {
    flex: 1,
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
  },
});

export default AreaScreen;
