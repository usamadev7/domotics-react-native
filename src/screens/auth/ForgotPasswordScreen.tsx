import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../../components/ui';
import { AuthLayout } from '../../components/layouts';
import { colors, spacing, fontSize, fontFamily } from '../../theme';
import { it } from '../../locale/it';

type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  Success: { type: string };
};

type ForgotPasswordScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;
};

const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');

  const handleResetPassword = () => {
    // UI only - no actual password reset
    navigation.navigate('Success', { type: 'reset' });
  };

  return (
    <AuthLayout showLogo={false}>
      {/* Icon Placeholder */}
      <View style={styles.iconContainer}>
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>🔑</Text>
        </View>
      </View>

      {/* Header Text */}
      <View style={styles.headerContainer}>
        <Text style={styles.title}>{it.auth.forgotTitle}</Text>
        <Text style={styles.subtitle}>
          {it.auth.forgotSubtitle}
        </Text>
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        <Input
          label={it.auth.email}
          placeholder={it.auth.emailPh}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />

        <Button title={it.auth.sendReset} onPress={handleResetPassword} style={styles.resetButton} />
      </View>

      {/* Back to Login */}
      <View style={styles.backContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{it.auth.backToSignIn}</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 40,
  },
  headerContainer: {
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
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
    lineHeight: 24,
  },
  formContainer: {
    marginBottom: spacing.xl,
  },
  resetButton: {
    marginTop: spacing.lg,
  },
  backContainer: {
    alignItems: 'center',
  },
  backText: {
    fontSize: fontSize.base,
    color: colors.primary,
    fontFamily: fontFamily.semibold,
  },
});

export default ForgotPasswordScreen;
