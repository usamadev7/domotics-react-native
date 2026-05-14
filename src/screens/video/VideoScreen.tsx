import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import SecureInput from '../../components/ui/SecureInput';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';
import { colors, spacing, borderRadius, fontSize, fontFamily, Shadows } from '../../theme';
import { commonScreen } from '../../theme/commonScreenStyles';
import { it } from '../../locale/it';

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

  return (
    <>
      <ScrollView style={commonScreen.screen} contentContainerStyle={commonScreen.scrollPad}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="videocam" size={36} color={colors.primary} />
          </View>
          <Text style={styles.heroTitle}>{it.video.title}</Text>
          <Text style={styles.heroBody}>
            {it.video.body}
          </Text>
        </View>

        <View style={styles.panel}>
          <SecureInput
            label={it.video.keyLabel}
            value={mydomoticsKey}
            onChangeText={setMydomoticsKey}
            placeholder={it.video.keyPh}
          />
          <SecureInput
            label={it.video.camLabel}
            value={mydomoticsCamId}
            onChangeText={setMydomoticsCamId}
            placeholder={it.video.camPh}
          />
          <TouchableOpacity style={styles.accessBtn} activeOpacity={0.88}>
            <View style={styles.accessInner}>
              <Ionicons name="play" size={20} color={colors.white} />
              <Text style={styles.accessText}>{it.video.access}</Text>
            </View>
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

const styles = StyleSheet.create({
  hero: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.accentWashStrong,
    backgroundColor: colors.accentWash,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    ...Shadows.sm,
  },
  heroTitle: {
    fontSize: fontSize.xl,
    fontFamily: fontFamily.semibold,
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  heroBody: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  panel: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...Shadows.card,
  },
  accessBtn: {
    marginTop: spacing.sm,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...Shadows.primaryButton,
  },
  accessInner: {
    height: 52,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
  },
  accessText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.white,
  },
});

export default VideoScreen;
