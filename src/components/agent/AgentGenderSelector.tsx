import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { colors, spacing, fontSize, fontFamily, Shadows, borderRadius } from '../../theme';
import { AgentGender } from '../../constants/heygen';
import { AGENT_AVATAR_STORAGE_KEY, AGENT_AVATAR_PREVIEW_GIF } from '../../constants/agentAvatar';
import { storage } from '../../utils/storage';
import { it } from '../../locale/it';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function parseGender(saved: string | null): AgentGender {
  if (saved === 'male' || saved === 'female') return saved;
  return 'male';
}

/**
 * Compact male/female picker; writes the same key as Avatar settings and the agent modal.
 */
const AgentGenderSelector: React.FC = () => {
  const [gender, setGender] = useState<AgentGender>('male');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const saved = await storage.getItem(AGENT_AVATAR_STORAGE_KEY);
        if (!cancelled) setGender(parseGender(saved));
      } catch {
        if (!cancelled) setGender('male');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const select = useCallback(async (next: AgentGender) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setGender(next);
    try {
      await storage.setItem(AGENT_AVATAR_STORAGE_KEY, next);
    } catch (e) {
      console.warn('[AgentGenderSelector] save failed', e);
    }
  }, []);

  const Option = ({ value, label }: { value: AgentGender; label: string }) => {
    const selected = gender === value;
    const uri = AGENT_AVATAR_PREVIEW_GIF[value];
    return (
      <TouchableOpacity
        style={[styles.option, selected && styles.optionSelected]}
        onPress={() => select(value)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={it.agentGender.accessibilityLabel(label)}
      >
        <Image source={{ uri }} style={styles.preview} resizeMode="cover" />
        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{it.agentGender.title}</Text>
      <Text style={styles.subtitle}>{it.agentGender.subtitle}</Text>
      <View style={styles.row}>
        <Option value="male" label={it.agentGender.male} />
        <Option value="female" label={it.agentGender.female} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...Shadows.card,
  },
  title: {
    fontSize: fontSize.lg,
    fontFamily: fontFamily.semibold,
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  option: {
    flex: 1,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.screenMuted,
    overflow: 'hidden',
    paddingBottom: spacing.sm,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
    ...Shadows.sm,
  },
  preview: {
    width: '100%',
    height: 112,
    backgroundColor: colors.ink,
  },
  optionLabel: {
    marginTop: spacing.sm,
    textAlign: 'center',
    fontSize: fontSize.base,
    fontFamily: fontFamily.medium,
    color: colors.textSecondary,
  },
  optionLabelSelected: {
    color: colors.primary,
    fontFamily: fontFamily.semibold,
  },
});

export default AgentGenderSelector;
