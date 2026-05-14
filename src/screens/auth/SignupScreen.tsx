import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../../components/ui';
import { AuthLayout } from '../../components/layouts';
import { colors, spacing, fontSize, fontFamily } from '../../theme';
import { registerHuaweiUser } from '../../services/huaweiSmartApi';
import { it } from '../../locale/it';

type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  Success: { type: string };
};

type SignupScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Signup'>;
};

const SignupScreen: React.FC<SignupScreenProps> = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async () => {
    try {
      await registerHuaweiUser({
        userName: email.trim(),
        userPwd: password,
        fullName: fullName.trim(),
      });
      navigation.navigate('Success', { type: 'signup' });
    } catch (error) {
      Alert.alert(
        it.auth.registrationUnavailable,
        error instanceof Error
          ? error.message
          : it.auth.registrationDetail,
      );
    }
  };

  return (
    <AuthLayout>
      {/* Header Text */}
      <View style={styles.headerContainer}>
        <Text style={styles.title}>{it.auth.createAccount}</Text>
        <Text style={styles.subtitle}>{it.auth.joinSubtitle}</Text>
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        <Input
          label={it.auth.fullName}
          placeholder={it.auth.fullNamePh}
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
          autoComplete="name"
        />

        <Input
          label={it.auth.email}
          placeholder={it.auth.emailPh}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />

        <Input
          label={it.auth.password}
          placeholder={it.auth.passwordCreatePh}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoComplete="password"
          rightIcon={<Text style={styles.showPasswordText}>{showPassword ? it.auth.hide : it.auth.show}</Text>}
          onRightIconPress={() => setShowPassword(!showPassword)}
        />

        <Text style={styles.termsText}>
          {it.auth.termsPrefix}
          <Text style={styles.termsLink}>{it.auth.termsOfService}</Text>
          {it.auth.and}
          <Text style={styles.termsLink}>{it.auth.privacyPolicy}</Text>
        </Text>

        <Button title={it.auth.createAccountBtn} onPress={handleSignup} style={styles.signupButton} />
      </View>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>{it.auth.or}</Text>
        <View style={styles.divider} />
      </View>

      {/* Login Link */}
      <View style={styles.loginContainer}>
        <Text style={styles.loginText}>{it.auth.alreadyAccount}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginLink}>{it.auth.signIn}</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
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
  },
  formContainer: {
    marginBottom: spacing.lg,
  },
  showPasswordText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontFamily: fontFamily.medium,
  },
  termsText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  termsLink: {
    color: colors.primary,
    fontFamily: fontFamily.medium,
  },
  signupButton: {
    marginTop: spacing.md,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
  },
  loginLink: {
    fontSize: fontSize.base,
    color: colors.primary,
    fontFamily: fontFamily.semibold,
  },
});

export default SignupScreen;
