import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import SecureInput from '../../components/ui/SecureInput';
import Sidebar from '../../components/ui/Sidebar';
import { RootStackParamList, TabParamList } from '../../navigation/types';
import { colors, spacing, borderRadius, fontSize, fontFamily, Shadows } from '../../theme';
import { commonScreen } from '../../theme/commonScreenStyles';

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
        <LinearGradient
          colors={[colors.accentWashStrong, colors.accentWash]}
          style={styles.hero}
        >
          <View style={styles.heroIcon}>
            <Ionicons name="videocam" size={36} color={colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Video access</Text>
          <Text style={styles.heroBody}>
            Connect your Mydomotics camera with your key and camera ID.
          </Text>
        </LinearGradient>

        <View style={styles.panel}>
          <SecureInput
            label="Mydomotics key"
            value={mydomoticsKey}
            onChangeText={setMydomoticsKey}
            placeholder="Enter your key"
          />
          <SecureInput
            label="Camera ID"
            value={mydomoticsCamId}
            onChangeText={setMydomoticsCamId}
            placeholder="Enter camera ID"
          />
          <TouchableOpacity style={styles.accessBtn} activeOpacity={0.88}>
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.accessGradient}
            >
              <Ionicons name="play" size={20} color={colors.white} />
              <Text style={styles.accessText}>Access camera</Text>
            </LinearGradient>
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
  accessGradient: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  accessText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.white,
  },
});

export default VideoScreen;
