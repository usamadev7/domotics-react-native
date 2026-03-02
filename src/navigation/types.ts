import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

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
  AddGateway: undefined;
  AddArea: undefined;
  Device: { areaId: string; areaName: string };
  EditDevice: { areaId: string; areaName: string; deviceRecordId: string };
  SelectDeviceType: { areaId: string; areaName: string };
  AddDeviceForm: {
    areaId: string;
    areaName: string;
    deviceTypeId: string;
    deviceTypeName: string;
  };
  SceneEditor: { sceneId?: string } | undefined;
  MainTabs: undefined;
};

export type TabParamList = {
  Home: undefined;
  Gateway: undefined;
  Area: undefined;
  Mode: undefined;
  Video: undefined;
};

export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;
export type TabNavigationProp = BottomTabNavigationProp<TabParamList>;