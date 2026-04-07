import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize, fontFamily, Shadows } from '../../theme';

interface AgentCardProps {
  agentName?: string;
  helperText?: string;
  onInteract: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({
  agentName = 'Hygiene Agent',
  helperText = 'Get help with your smart home hygiene tasks',
  onInteract,
}) => {
  return (
    <View style={styles.outer}>
      <View style={styles.accentBar} />
      <View style={styles.inner}>
        <View style={styles.row}>
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarRing}
          >
            <View style={styles.avatarInner}>
              <Ionicons name="sparkles" size={28} color={colors.white} />
            </View>
          </LinearGradient>
          <View style={styles.textBlock}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>AI</Text>
            </View>
            <Text style={styles.title}>{agentName}</Text>
            <Text style={styles.helper}>{helperText}</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={onInteract}
          style={styles.cta}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.ctaGradient}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.white} />
            <Text style={styles.ctaText}>Talk to agent</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.white} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    borderRadius: borderRadius.xl,
    backgroundColor: colors.card,
    overflow: 'hidden',
    ...Shadows.lifted,
  },
  accentBar: {
    height: 4,
    backgroundColor: colors.primary,
  },
  inner: {
    padding: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  avatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarInner: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 33,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textBlock: {
    flex: 1,
    paddingTop: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentWashStrong,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.sm,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontFamily: fontFamily.semibold,
    color: colors.primary,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: fontSize.xl,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  helper: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  cta: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...Shadows.primaryButton,
  },
  ctaGradient: {
    flexDirection: 'row',
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: spacing.lg,
  },
  ctaText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.white,
    flex: 1,
    textAlign: 'center',
  },
});

export default AgentCard;
