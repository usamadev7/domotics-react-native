import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  Success: { type: string };
  Home: undefined;
  HygieneAgentOverview: undefined;
  HygieneAgentSettings: undefined;
  AgentPermissions: undefined;
  TestHygieneAgent: undefined;
  AvatarSettings: undefined;
};

export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;
