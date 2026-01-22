import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, borderRadius, fontSize, fontFamily } from '../theme';
import { RootStackParamList } from '../navigation/types';

type AvatarSettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AvatarSettings'>;
};

const AvatarSettingsScreen: React.FC<AvatarSettingsScreenProps> = ({ navigation }) => {
  const [selectedGender, setSelectedGender] = useState<'male' | 'female'>('male');

  const handleSave = () => {
    // UI only - no functionality
    console.log('Gender selected:', selectedGender);
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Avatar</Text>
        <Text style={styles.subtitle}>Choose the gender for your agent</Text>
      </View>

      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={[styles.option, selectedGender === 'male' && styles.optionSelected]}
          onPress={() => setSelectedGender('male')}
          activeOpacity={0.7}
        >
          <View style={styles.optionContent}>
            <Text style={styles.optionIcon}>👨</Text>
            <Text style={styles.optionLabel}>Male</Text>
          </View>
          {selectedGender === 'male' && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, selectedGender === 'female' && styles.optionSelected]}
          onPress={() => setSelectedGender('female')}
          activeOpacity={0.7}
        >
          <View style={styles.optionContent}>
            <Text style={styles.optionIcon}>👩</Text>
            <Text style={styles.optionLabel}>Female</Text>
          </View>
          {selectedGender === 'female' && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
        <Text style={styles.saveButtonText}>Save</Text>
      </TouchableOpacity>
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: fontSize.xxxl,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  optionsContainer: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '08',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  optionLabel: {
    fontSize: fontSize.xl,
    fontFamily: fontFamily.medium,
    color: colors.textPrimary,
  },
  checkmark: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    fontSize: fontSize.lg,
    color: colors.white,
    fontFamily: fontFamily.semibold,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  saveButtonText: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.semibold,
    color: colors.white,
  },
});

export default AvatarSettingsScreen;
