import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Dropdown, Button } from '../../components/ui';
import { colors, spacing, borderRadius, fontSize, fontFamily } from '../../theme';
import { RootStackParamList } from '../../navigation/types';
import { it } from '../../locale/it';

type HygieneAgentSettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'HygieneAgentSettings'>;
};

const HygieneAgentSettingsScreen: React.FC<HygieneAgentSettingsScreenProps> = ({
  navigation,
}) => {
  const [gender, setGender] = useState('male');

  const genderOptions = [
    { label: it.agentGender.male, value: 'male' },
    { label: it.agentGender.female, value: 'female' },
  ];

  const handleSave = () => {
    console.log('Save pressed');
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{it.hygieneSettings.sectionTitle}</Text>
        <Text style={styles.sectionDescription}>
          {it.hygieneSettings.sectionDescription}
        </Text>

        <Dropdown
          label={it.hygieneSettings.genderLabel}
          options={genderOptions}
          value={gender}
          onValueChange={setGender}
          placeholder={it.hygieneSettings.genderPh}
        />
      </View>

      <Button title={it.avatarSettings.save} onPress={handleSave} style={styles.saveButton} />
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
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  sectionDescription: {
    fontSize: fontSize.base,
    fontFamily: fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 24,
  },
  saveButton: {
    marginTop: spacing.md,
  },
});

export default HygieneAgentSettingsScreen;
