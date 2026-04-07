import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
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
import { colors, fontSize, fontFamily, spacing, borderRadius, Shadows } from '../../theme';
import { commonScreen } from '../../theme/commonScreenStyles';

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
          style={commonScreen.headerGear}
          onPress={() => setSidebarVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const scenes = selectedGateway ? getScenesByGatewayId(selectedGateway.id) : [];

  const formatSchedule = (schedule?: { days: string[]; time: string }) => {
    if (!schedule || !schedule.days?.length || !schedule.time) return 'No schedule';
    const labels = schedule.days.map((d) => dayLabel[d] ?? d).join(', ');
    return `${labels} · ${schedule.time}`;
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
        <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollCenter}>
          <View style={commonScreen.emptyWrap}>
            <View style={commonScreen.emptyIcon}>
              <Ionicons name="color-wand-outline" size={40} color={colors.primary} />
            </View>
            <Text style={commonScreen.emptyTitle}>No gateway selected</Text>
            <Text style={commonScreen.emptyBody}>
              Select a gateway in the Gateway tab. Scenes are separate for each gateway.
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
        <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollCenter}>
          <Text style={[commonScreen.eyebrow, { alignSelf: 'center' }]}>
            Gateway · {selectedGateway.name}
          </Text>
          <View style={commonScreen.emptyWrap}>
            <View style={commonScreen.emptyIcon}>
              <Ionicons name="color-wand-outline" size={40} color={colors.primary} />
            </View>
            <Text style={commonScreen.emptyTitle}>No scenes yet</Text>
            <Text style={commonScreen.emptyBody}>
              Combine device actions into one-tap scenes for this gateway.
            </Text>
            <TouchableOpacity
              onPress={handleAddScene}
              style={[commonScreen.primaryCta, commonScreen.primaryCtaWide]}
              activeOpacity={0.88}
            >
              <Text style={commonScreen.primaryCtaText}>Create scene</Text>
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
        <Text style={commonScreen.sectionTitle}>Scenes</Text>
        <Text style={commonScreen.sectionHint}>
          Run instantly or edit devices, actions, and schedules.
        </Text>

        {scenes.map((scene) => (
          <View key={scene.id} style={commonScreen.card}>
            <View style={styles.sceneHead}>
              <View style={styles.sceneIcon}>
                <Ionicons name="flash-outline" size={22} color={colors.primary} />
              </View>
              <View style={styles.sceneText}>
                <Text style={styles.sceneName}>{scene.name}</Text>
                <Text style={styles.sceneMeta}>
                  {formatSchedule(scene.schedule)} · {scene.deviceIds.length} device
                  {scene.deviceIds.length === 1 ? '' : 's'}
                </Text>
              </View>
            </View>

            <View style={styles.sceneActions}>
              <TouchableOpacity
                onPress={() => handleRunScene(scene)}
                style={styles.runBtn}
                activeOpacity={0.88}
              >
                <Text style={styles.runBtnText}>Run</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleEditScene(scene.id)}
                style={styles.editBtn}
                activeOpacity={0.88}
              >
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <TouchableOpacity
          onPress={handleAddScene}
          style={commonScreen.dashedAdd}
          activeOpacity={0.85}
        >
          <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
          <Text style={[commonScreen.dashedAddText, { color: colors.primary }]}>Add scene</Text>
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
  sceneHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  sceneIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accentWash,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  sceneText: {
    flex: 1,
  },
  sceneName: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
  },
  sceneMeta: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 20,
  },
  sceneActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  runBtn: {
    flex: 1,
    height: 46,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.primaryButton,
  },
  runBtnText: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.semibold,
    color: colors.white,
  },
  editBtn: {
    flex: 1,
    height: 46,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.screenMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBtnText: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
  },
});

export default ModeScreen;
