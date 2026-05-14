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
import { it, weekdayShortIt } from '../../locale/it';

type ModeScreenProps = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'Mode'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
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
      label: it.nav.yourAvatar,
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
    if (!schedule || !schedule.days?.length || !schedule.time) return it.mode.noSchedule;
    const labels = schedule.days.map((d) => weekdayShortIt[d] ?? d).join(', ');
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
      Alert.alert(it.mode.executedTitle, it.mode.executedBody);
    } catch (_) {
      Alert.alert(it.mode.runFailedTitle, it.mode.runFailedBody);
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
            <Text style={commonScreen.emptyTitle}>{it.mode.noGwTitle}</Text>
            <Text style={commonScreen.emptyBody}>
              {it.mode.noGwBody}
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
            {it.area.gwLabel} · {selectedGateway.name}
          </Text>
          <View style={commonScreen.emptyWrap}>
            <View style={commonScreen.emptyIcon}>
              <Ionicons name="color-wand-outline" size={40} color={colors.primary} />
            </View>
            <Text style={commonScreen.emptyTitle}>{it.mode.emptyTitle}</Text>
            <Text style={commonScreen.emptyBody}>
              {it.mode.emptyBody}
            </Text>
            <TouchableOpacity
              onPress={handleAddScene}
              style={[commonScreen.primaryCta, commonScreen.primaryCtaWide]}
              activeOpacity={0.88}
            >
              <Text style={commonScreen.primaryCtaText}>{it.mode.createScene}</Text>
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
        <Text style={commonScreen.eyebrow}>
          {it.area.gwLabel} · {selectedGateway.name}
        </Text>
        <Text style={commonScreen.sectionTitle}>{it.mode.sectionTitle}</Text>
        <Text style={commonScreen.sectionHint}>
          {it.mode.sectionHint}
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
                  {formatSchedule(scene.schedule)} · {scene.deviceIds.length}{' '}
                  {scene.deviceIds.length === 1 ? it.mode.deviceSingular : it.mode.devicePlural}
                </Text>
              </View>
            </View>

            <View style={styles.sceneActions}>
              <TouchableOpacity
                onPress={() => handleRunScene(scene)}
                style={styles.runBtn}
                activeOpacity={0.88}
              >
                <Text style={styles.runBtnText}>{it.mode.run}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleEditScene(scene.id)}
                style={styles.editBtn}
                activeOpacity={0.88}
              >
                <Text style={styles.editBtnText}>{it.mode.edit}</Text>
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
          <Text style={[commonScreen.dashedAddText, { color: colors.primary }]}>{it.mode.addScene}</Text>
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
