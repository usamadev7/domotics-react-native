import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing, borderRadius, fontSize, fontFamily } from './spacing';
import { Shadows } from './shadows';

/**
 * Shared list / empty-state patterns for tab and stack screens.
 */
export const commonScreen = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screenMuted,
  },
  scrollPad: {
    padding: spacing.lg,
    paddingBottom: 48,
  },
  scrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  eyebrow: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontFamily: fontFamily.semibold,
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  sectionHint: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...Shadows.card,
  },
  cardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.accentWash,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  primaryCta: {
    height: 52,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    ...Shadows.primaryButton,
  },
  primaryCtaWide: {
    alignSelf: 'stretch',
    maxWidth: 320,
    width: '100%',
  },
  primaryCtaText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.white,
  },
  dashedAdd: {
    marginTop: spacing.md,
    height: 52,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.card,
    gap: spacing.sm,
    ...Shadows.sm,
  },
  dashedAddText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.medium,
    color: colors.textSecondary,
  },
  emptyWrap: {
    alignItems: 'center',
  },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.accentWashStrong,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: fontSize.xxl,
    fontFamily: fontFamily.semibold,
    color: colors.ink,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  errorText: {
    fontSize: fontSize.sm,
    fontFamily: fontFamily.regular,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.sm,
    maxWidth: 300,
  },
  headerGear: {
    marginRight: spacing.md,
    padding: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.card,
    ...Shadows.sm,
  },
});
