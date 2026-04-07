import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../../components/ui';
import { AuthLayout } from '../../components/layouts';
import { colors, spacing, fontSize, fontFamily, borderRadius, Shadows } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';
import { useGateways } from '../../contexts/GatewayContext';
import { useAreas } from '../../contexts/AreaContext';
import { useDevices } from '../../contexts/DeviceContext';
import {
  getHuaweiGatewayList,
  syncHuaweiGatewayAreasAndBulbs,
} from '../../services/huaweiSmartApi';
import AgentGenderSelector from '../../components/agent/AgentGenderSelector';

type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  Success: { type: string };
};

type LoginScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
};

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const { setGatewaysData } = useGateways();
  const { areas, setAreasData } = useAreas();
  const { devices, setDevicesData } = useDevices();

  const handleLogin = async () => {
    const normalizedUserName = userName.trim();
    if (!normalizedUserName || !password.trim()) {
      Alert.alert('Missing details', 'Please enter username and password.');
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await login({ userName: normalizedUserName, userPwd: password });

      const gateways = await getHuaweiGatewayList(normalizedUserName);
      const mapped = gateways.map((gateway) => ({
        id: `gw_${gateway.gatewayId}`,
        name: gateway.gatewayName?.trim() || gateway.gatewayId,
        gatewayId: gateway.gatewayId,
        password: gateway.gatewayPwd,
      }));
      await setGatewaysData(mapped, mapped[0]?.id ?? null);

      // Step 2 sync: after login, fetch areas + only bulb devices for selected gateway.
      if (mapped[0]) {
        const selectedGateway = mapped[0];
        const previousPowerByDeviceId = Object.fromEntries(
          devices
            .filter((d) => d.deviceTypeId === 'light' && !!d.deviceId)
            .map((d) => [String(d.deviceId), !!d.isOn])
        );
        const synced = await syncHuaweiGatewayAreasAndBulbs({
          localGatewayId: selectedGateway.id,
          hostId: selectedGateway.gatewayId,
          previousPowerByDeviceId,
        });

        const nextAreas = [
          ...areas.filter((a) => a.gatewayId !== selectedGateway.id),
          ...synced.areas,
        ];
        await setAreasData(nextAreas);

        const nextDevices = [
          ...devices.filter((d) => !d.id.startsWith(`device_hw_${selectedGateway.id}_`)),
          ...synced.devices,
        ];
        await setDevicesData(nextDevices);
      }
    } catch (error) {
      console.error('Login failed:', error);
      Alert.alert('Login failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      {/* Welcome Text */}
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to manage your smart home</Text>
      </View>

      <AgentGenderSelector />

      {/* Form */}
      <View style={styles.formCard}>
        <Input
          label="Username"
          placeholder="Enter your username"
          value={userName}
          onChangeText={setUserName}
          keyboardType="default"
          autoCapitalize="none"
          autoComplete="username"
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoComplete="password"
          rightIcon={<Text style={styles.showPasswordText}>{showPassword ? 'Hide' : 'Show'}</Text>}
          onRightIconPress={() => setShowPassword(!showPassword)}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('ForgotPassword')}
          style={styles.forgotPasswordButton}
        >
          <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </TouchableOpacity>

        <Button
          title="Sign In"
          onPress={handleLogin}
          style={styles.loginButton}
          loading={isSubmitting}
        />
      </View>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.divider} />
      </View>

      {/* Sign Up Link */}
      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.signupLink}>Sign Up</Text>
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
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
  },
  formCard: {
    marginBottom: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...Shadows.card,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
  },
  forgotPasswordText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontFamily: fontFamily.medium,
  },
  showPasswordText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontFamily: fontFamily.medium,
  },
  loginButton: {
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
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
  },
  signupLink: {
    fontSize: fontSize.base,
    color: colors.primary,
    fontFamily: fontFamily.semibold,
  },
});

export default LoginScreen;
