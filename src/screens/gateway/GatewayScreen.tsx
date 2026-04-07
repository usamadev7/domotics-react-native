import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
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
import { loadAllPowerStates, syncHuaweiGatewayAreasAndBulbs } from '../../services/huaweiSmartApi';
import { colors, fontSize, fontFamily, spacing } from '../../theme';
import { commonScreen } from '../../theme/commonScreenStyles';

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
          style={commonScreen.headerGear}
          onPress={() => setSidebarVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={22} color={colors.textPrimary} />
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
      const previousPowerByDeviceId = await loadAllPowerStates();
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
        <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollCenter}>
          <View style={commonScreen.emptyWrap}>
            <View style={commonScreen.emptyIcon}>
              <Ionicons name="server-outline" size={40} color={colors.primary} />
            </View>
            <Text style={commonScreen.emptyTitle}>No gateway yet</Text>
            <Text style={commonScreen.emptyBody}>
              Add a gateway to manage your smart home. Each gateway has its own areas and scenes.
            </Text>
            <TouchableOpacity
              onPress={handleAddGateway}
              style={[commonScreen.primaryCta, commonScreen.primaryCtaWide]}
              activeOpacity={0.88}
            >
              <Text style={commonScreen.primaryCtaText}>Add gateway</Text>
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
        <Text style={commonScreen.sectionTitle}>Select gateway</Text>
        <Text style={commonScreen.sectionHint}>
          Area and Mode are scoped to the gateway you select.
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
          style={commonScreen.dashedAdd}
          activeOpacity={0.85}
        >
          <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
          <Text style={[commonScreen.dashedAddText, { color: colors.primary }]}>Add gateway</Text>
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
      activeOpacity={0.88}
      style={[commonScreen.card, isSelected && commonScreen.cardSelected]}
    >
      <View style={commonScreen.cardRow}>
        <View style={styles.gwText}>
          <Text style={styles.gwName}>{gateway.name}</Text>
          <Text style={styles.gwId}>ID · {gateway.gatewayId}</Text>
          {isSyncing ? (
            <Text style={styles.gwSync}>Syncing areas and devices…</Text>
          ) : null}
        </View>
        {isSelected ? (
          <View style={styles.checkWrap}>
            <Ionicons name="checkmark-circle" size={26} color={colors.primary} />
          </View>
        ) : (
          <Ionicons name="chevron-forward" size={22} color={colors.textTertiary} />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gwText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  gwName: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
  },
  gwId: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    marginTop: 4,
  },
  gwSync: {
    fontSize: fontSize.xs,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    marginTop: 6,
  },
  checkWrap: {
    justifyContent: 'center',
  },
});

export default GatewayScreen;
