import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDevices } from '../../contexts/DeviceContext';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { getDeviceTypeById } from '../../constants/deviceTypes';
import { RootStackParamList } from '../../navigation/types';
import {
  controlHuaweiBulb,
  getStoredHuaweiCredentials,
  loadAllPowerStates,
  savePowerState,
  syncHuaweiGatewayAreasAndBulbs,
} from '../../services/huaweiSmartApi';
import { colors, fontSize, fontFamily, spacing, borderRadius } from '../../theme';
import { commonScreen } from '../../theme/commonScreenStyles';

type DeviceScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Device'>;
  route: RouteProp<RootStackParamList, 'Device'>;
};

const DeviceScreen: React.FC<DeviceScreenProps> = ({ navigation, route }) => {
  const { areaId, areaName } = route.params;
  const { getDevicesByAreaId, setDevicePower, devices: allDevices, setDevicesData } = useDevices();
  const { selectedGateway } = useGateways();
  const { areas: allAreas, setAreasData } = useAreas();
  const devices = getDevicesByAreaId(areaId);
  const [updatingDeviceId, setUpdatingDeviceId] = React.useState<string | null>(null);

  const allDevicesRef = React.useRef(allDevices);
  const allAreasRef = React.useRef(allAreas);
  const updatingDeviceIdRef = React.useRef(updatingDeviceId);
  React.useEffect(() => {
    allDevicesRef.current = allDevices;
  }, [allDevices]);
  React.useEffect(() => {
    allAreasRef.current = allAreas;
  }, [allAreas]);
  React.useEffect(() => {
    updatingDeviceIdRef.current = updatingDeviceId;
  }, [updatingDeviceId]);

  const handleAddDevice = () => {
    navigation.navigate('SelectDeviceType', { areaId, areaName });
  };

  const refreshGatewaySync = React.useCallback(
    async (overridePowerByDeviceId?: Record<string, boolean>) => {
      if (!selectedGateway) return;

      const storedPowerStates = await loadAllPowerStates();
      const inMemoryPowerStates = Object.fromEntries(
        allDevicesRef.current
          .filter((d) => d.deviceTypeId === 'light' && !!d.deviceId)
          .map((d) => [String(d.deviceId), !!d.isOn])
      );
      const previousPowerByDeviceId: Record<string, boolean> = {
        ...storedPowerStates,
        ...inMemoryPowerStates,
        ...(overridePowerByDeviceId ?? {}),
      };

      const synced = await syncHuaweiGatewayAreasAndBulbs({
        localGatewayId: selectedGateway.id,
        hostId: selectedGateway.gatewayId,
        previousPowerByDeviceId,
      });

      const nextAreas = [
        ...allAreasRef.current.filter((a) => a.gatewayId !== selectedGateway.id),
        ...synced.areas,
      ];
      await setAreasData(nextAreas);

      const nextDevices = [
        ...allDevicesRef.current.filter((d) => !d.id.startsWith(`device_hw_${selectedGateway.id}_`)),
        ...synced.devices,
      ];
      await setDevicesData(nextDevices);
    },
    [selectedGateway, setAreasData, setDevicesData]
  );

  const handleToggleBulb = React.useCallback(
    async (deviceRecordId: string, nextIsOn: boolean, eleId?: string) => {
      if (!selectedGateway) {
        Alert.alert('No gateway selected', 'Please select a gateway first.');
        return;
      }
      if (!eleId) {
        Alert.alert('Missing device ID', 'This bulb cannot be controlled because device ID is missing.');
        return;
      }
      if (updatingDeviceIdRef.current) return;

      setUpdatingDeviceId(deviceRecordId);
      try {
        const creds = await getStoredHuaweiCredentials();
        if (!creds?.userName) {
          throw new Error('User session not found. Please login again.');
        }

        await controlHuaweiBulb({
          hostId: selectedGateway.gatewayId,
          eleId,
          userName: creds.userName,
          turnOn: nextIsOn,
        });

        await savePowerState(eleId, nextIsOn);
        await setDevicePower(deviceRecordId, nextIsOn);
        await refreshGatewaySync({ [eleId]: nextIsOn });
      } catch (error) {
        Alert.alert(
          'Control failed',
          error instanceof Error ? error.message : 'Failed to control bulb.'
        );
      } finally {
        setUpdatingDeviceId(null);
      }
    },
    [selectedGateway, setDevicePower, refreshGatewaySync]
  );

  React.useEffect(() => {
    if (!selectedGateway) return;
    let cancelled = false;

    const syncNow = async () => {
      if (cancelled || updatingDeviceIdRef.current) return;
      try {
        await refreshGatewaySync();
      } catch (error) {
        console.warn('Background bulb sync failed:', error);
      }
    };

    void syncNow();
    const intervalId = setInterval(() => {
      void syncNow();
    }, 5000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [selectedGateway, refreshGatewaySync]);

  return (
    <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollPad}>
      <Text style={commonScreen.eyebrow}>Devices in</Text>
      <Text style={styles.areaTitle}>{areaName}</Text>

      {devices.length === 0 ? (
        <View style={commonScreen.emptyWrap}>
          <View style={[commonScreen.emptyIcon, { marginTop: spacing.lg }]}>
            <Ionicons name="hardware-chip-outline" size={40} color={colors.primary} />
          </View>
          <Text style={commonScreen.emptyTitle}>No devices yet</Text>
          <Text style={commonScreen.emptyBody}>
            Add devices to this area: pick a type, then name it.
          </Text>
          <TouchableOpacity
            onPress={handleAddDevice}
            style={[commonScreen.primaryCta, { paddingHorizontal: spacing.xxl }]}
            activeOpacity={0.88}
          >
            <Text style={commonScreen.primaryCtaText}>Add device</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {devices.map((d) => {
            const typeInfo = getDeviceTypeById(d.deviceTypeId);
            return (
              <TouchableOpacity
                key={d.id}
                onPress={() =>
                  navigation.navigate('EditDevice', {
                    areaId,
                    areaName,
                    deviceRecordId: d.id,
                  })
                }
                activeOpacity={0.88}
                style={commonScreen.card}
              >
                <View style={styles.deviceRow}>
                  <View style={styles.deviceIcon}>
                    <Ionicons
                      name={(typeInfo?.icon ?? 'hardware-chip-outline') as React.ComponentProps<
                        typeof Ionicons
                      >['name']}
                      size={22}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.deviceText}>
                    <Text style={styles.deviceName}>{d.name}</Text>
                    {(typeInfo || d.factory || d.deviceId) && (
                      <Text style={styles.deviceMeta} numberOfLines={2}>
                        {[
                          typeInfo?.name,
                          d.factory ? `Factory: ${d.factory}` : undefined,
                          d.deviceId ? `ID: ${d.deviceId}` : undefined,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation?.();
                      void handleToggleBulb(d.id, !d.isOn, d.deviceId);
                    }}
                    style={[
                      styles.powerPill,
                      d.isOn ? styles.powerOn : styles.powerOff,
                      updatingDeviceId === d.id && styles.powerBusy,
                    ]}
                    activeOpacity={0.85}
                    disabled={updatingDeviceId === d.id}
                  >
                    <Text style={[styles.powerText, d.isOn ? styles.powerTextOn : styles.powerTextOff]}>
                      {updatingDeviceId === d.id ? '…' : d.isOn ? 'ON' : 'OFF'}
                    </Text>
                  </TouchableOpacity>
                  <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </View>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            onPress={handleAddDevice}
            style={commonScreen.dashedAdd}
            activeOpacity={0.85}
          >
            <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
            <Text style={[commonScreen.dashedAddText, { color: colors.primary }]}>Add device</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  areaTitle: {
    fontSize: fontSize.xxl,
    fontFamily: fontFamily.semibold,
    color: colors.ink,
    marginBottom: spacing.lg,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accentWash,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  deviceText: {
    flex: 1,
    marginRight: spacing.sm,
  },
  deviceName: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
  },
  deviceMeta: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  powerPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
  },
  powerOn: {
    backgroundColor: 'rgba(46, 125, 50, 0.15)',
  },
  powerOff: {
    backgroundColor: colors.surface,
  },
  powerBusy: {
    opacity: 0.5,
  },
  powerText: {
    fontSize: fontSize.xs,
    fontFamily: fontFamily.semibold,
  },
  powerTextOn: {
    color: colors.success,
  },
  powerTextOff: {
    color: colors.textSecondary,
  },
});

export default DeviceScreen;
