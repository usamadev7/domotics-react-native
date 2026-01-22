import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Toggle, Button } from '../../components/ui';
import { colors, spacing, borderRadius, fontSize, fontFamily } from '../../theme';
import { RootStackParamList } from '../../navigation/types';

type AgentPermissionsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AgentPermissions'>;
};

interface Permission {
  id: string;
  label: string;
  description?: string;
}

const PERMISSIONS: Permission[] = [
  { id: 'lights', label: 'Lights', description: 'Control room and area lighting' },
  { id: 'ac', label: 'AC', description: 'Adjust air conditioning and temperature' },
  { id: 'tv', label: 'TV', description: 'Control television and media devices' },
  { id: 'curtains', label: 'Curtains', description: 'Open and close window curtains' },
  { id: 'fans', label: 'Fans', description: 'Control ceiling and standing fans' },
  { id: 'scenes', label: 'Scenes', description: 'Activate and manage home scenes' },
  { id: 'scheduling', label: 'Scheduling', description: 'Create and manage automated schedules' },
];

const AgentPermissionsScreen: React.FC<AgentPermissionsScreenProps> = ({ navigation }) => {
  const [permissions, setPermissions] = useState<Record<string, boolean>>({
    lights: true,
    ac: true,
    tv: false,
    curtains: true,
    fans: false,
    scenes: true,
    scheduling: true,
  });

  const handleToggle = (id: string) => {
    setPermissions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSave = () => {
    // UI only - no functionality
    console.log('Permissions saved');
    navigation.navigate('TestHygieneAgent');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Agent Permissions</Text>
        <Text style={styles.subtitle}>
          Select which devices and features your Hygiene Agent can control
        </Text>
      </View>

      <View style={styles.card}>
        {PERMISSIONS.map((permission) => (
          <View key={permission.id}>
            <Toggle
              label={permission.label}
              description={permission.description}
              value={permissions[permission.id] || false}
              onValueChange={() => handleToggle(permission.id)}
            />
            {permission.id !== PERMISSIONS[PERMISSIONS.length - 1].id && (
              <View style={styles.divider} />
            )}
          </View>
        ))}
      </View>

      <Button title="Save & Test Agent" onPress={handleSave} style={styles.saveButton} />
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
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xl,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.md,
  },
  saveButton: {
    marginTop: spacing.md,
  },
});

export default AgentPermissionsScreen;
