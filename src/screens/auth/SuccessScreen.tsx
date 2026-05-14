import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Button } from '../../components/ui';
import { colors, spacing, fontSize, fontFamily } from '../../theme';
import { it } from '../../locale/it';

type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  Success: { type: string };
};

type SuccessScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Success'>;
  route: RouteProp<AuthStackParamList, 'Success'>;
};

const SuccessScreen: React.FC<SuccessScreenProps> = ({ navigation, route }) => {
  const { type } = route.params;

  const getContent = () => {
    switch (type) {
      case 'signup':
        return {
          icon: '✅',
          title: it.auth.successSignupTitle,
          message: it.auth.successSignupMsg,
          buttonText: it.auth.getStarted,
        };
      case 'reset':
        return {
          icon: '📧',
          title: it.auth.successResetTitle,
          message: it.auth.successResetMsg,
          buttonText: it.auth.successResetBtn,
        };
      default:
        return {
          icon: '✨',
          title: it.auth.successDefaultTitle,
          message: it.auth.successDefaultMsg,
          buttonText: it.auth.continue,
        };
    }
  };

  const content = getContent();

  const handleContinue = () => {
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>{content.icon}</Text>
          </View>
        </View>

        {/* Text Content */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.message}>{content.message}</Text>
        </View>

        {/* Action Button */}
        <View style={styles.buttonContainer}>
          <Button title={content.buttonText} onPress={handleContinue} />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: spacing.xl,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 48,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: fontSize.xxxl,
    fontFamily: fontFamily.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  message: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    fontFamily: fontFamily.regular,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.lg,
  },
  buttonContainer: {
    width: '100%',
  },
});

export default SuccessScreen;
