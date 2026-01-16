import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  Success: { type: string };
  Home: undefined;
};

export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;
