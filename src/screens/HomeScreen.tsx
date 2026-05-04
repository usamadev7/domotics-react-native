import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Sidebar from '../components/ui/Sidebar';
import AgentCard from '../components/agent/AgentCard';
import AgentInteractionModal from '../components/agent/AgentInteractionModal';
import { colors, spacing, borderRadius, fontSize, fontFamily, Shadows } from '../theme';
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
  const [welcomeOnConnect, setWelcomeOnConnect] = useState(true);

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
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>Smart home</Text>
          <Text style={styles.heroTitle}>Welcome home</Text>
          <Text style={styles.heroSubtitle}>
            Your AI assistant and devices in one place
          </Text>
        </View>

        <AgentCard
          agentName="Hygiene Agent"
          helperText="Voice control for lights, scenes, and home status"
          onInteract={() => {
            setWelcomeOnConnect(false);
            setModalVisible(true);
          }}
        />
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
    backgroundColor: colors.accentWash,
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
});

export default HomeScreen;
