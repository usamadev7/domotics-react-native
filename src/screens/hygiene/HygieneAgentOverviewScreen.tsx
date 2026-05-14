import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, borderRadius, fontSize, fontFamily } from '../../theme';
import { RootStackParamList } from '../../navigation/types';
import { it } from '../../locale/it';

type HygieneAgentOverviewScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'HygieneAgentOverview'>;
};

const HygieneAgentOverviewScreen: React.FC<HygieneAgentOverviewScreenProps> = ({ navigation }) => {
  const isConfigured = false; // UI only - static state

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>{it.hygieneOverview.title}</Text>
        <View style={styles.headerRight}>
          <View style={[styles.badge, isConfigured && styles.badgeConfigured]}>
            <Text style={[styles.badgeText, isConfigured && styles.badgeTextConfigured]}>
              {isConfigured ? it.hygieneOverview.configured : it.hygieneOverview.notConfigured}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.gearButton}
            onPress={() => navigation.navigate('HygieneAgentSettings')}
            activeOpacity={0.7}
          >
            <Text style={styles.gearIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.agentName}>{it.hygieneOverview.cardName}</Text>
        <Text style={styles.description}>
          {it.hygieneOverview.description}
        </Text>
      </View>

      {isConfigured && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.testButton}
            onPress={() => navigation.navigate('TestHygieneAgent')}
            activeOpacity={0.7}
          >
            <Text style={styles.testButtonText}>{it.hygieneOverview.test}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  gearButton: {
    padding: spacing.sm,
  },
  gearIcon: {
    fontSize: fontSize.xl,
  },
  title: {
    fontSize: fontSize.xxxl,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeConfigured: {
    backgroundColor: colors.success + '15',
    borderColor: colors.success,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontFamily: fontFamily.medium,
    color: colors.textSecondary,
  },
  badgeTextConfigured: {
    color: colors.success,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  agentName: {
    fontSize: fontSize.xl,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  actions: {
    gap: spacing.md,
  },
  testButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  testButtonText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.white,
  },
});

export default HygieneAgentOverviewScreen;
