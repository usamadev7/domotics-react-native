import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, fontSize, fontFamily, Shadows } from '../../theme';

interface SidebarOption {
  id: string;
  label: string;
  icon?: string;
  onPress: () => void;
}

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
  options: SidebarOption[];
}

const Sidebar: React.FC<SidebarProps> = ({ visible, onClose, options }) => {
  const slideAnim = useRef(new Animated.Value(320)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 320,
        duration: 260,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.overlayPressable} onPress={onClose} />
        <Animated.View
          style={[
            styles.sidebar,
            {
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={[colors.card, colors.screenMuted]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 0.35 }}
            style={styles.header}
          >
            <View>
              <Text style={styles.headerEyebrow}>Account</Text>
              <Text style={styles.headerTitle}>Menu</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton} hitSlop={12}>
              <View style={styles.closeInner}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </View>
            </TouchableOpacity>
          </LinearGradient>

          <View style={styles.optionsContainer}>
            {options.map((option, index) => (
              <TouchableOpacity
                key={option.id}
                style={[styles.option, index === 0 && styles.optionFirst]}
                onPress={() => {
                  option.onPress();
                  onClose();
                }}
                activeOpacity={0.75}
              >
                {option.icon ? <Text style={styles.optionIcon}>{option.icon}</Text> : null}
                <Text style={styles.optionLabel}>{option.label}</Text>
                <View style={styles.optionChevron}>
                  <Ionicons name="chevron-forward" size={18} color={colors.primary} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  overlayPressable: {
    flex: 1,
    backgroundColor: colors.overlay,
  },
  sidebar: {
    width: '80%',
    maxWidth: 320,
    backgroundColor: colors.card,
    height: '100%',
    position: 'absolute',
    right: 0,
    top: 0,
    ...Shadows.lifted,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerEyebrow: {
    fontSize: fontSize.xs,
    fontFamily: fontFamily.medium,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontFamily: fontFamily.semibold,
    color: colors.ink,
  },
  closeButton: {
    padding: spacing.xs,
  },
  closeInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsContainer: {
    padding: spacing.md,
    paddingTop: spacing.lg,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.screenMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionFirst: {
    marginTop: 0,
  },
  optionIcon: {
    fontSize: fontSize.xl,
    marginRight: spacing.md,
  },
  optionLabel: {
    flex: 1,
    fontSize: fontSize.base,
    fontFamily: fontFamily.medium,
    color: colors.textPrimary,
  },
  optionChevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accentWash,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Sidebar;
