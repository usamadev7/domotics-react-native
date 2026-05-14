import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  DEVICE_CATEGORIES,
  getDeviceTypesByCategory,
  type DeviceType,
  type DeviceCategory,
} from '../../constants/deviceTypes';
import { RootStackParamList } from '../../navigation/types';
import { deviceCategoryLabel, it } from '../../locale/it';

type SelectDeviceTypeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SelectDeviceType'>;
  route: RouteProp<RootStackParamList, 'SelectDeviceType'>;
};

const GRID_COLUMNS = 3;
const CARD_SIZE = 96;

const SelectDeviceTypeScreen: React.FC<SelectDeviceTypeScreenProps> = ({ navigation, route }) => {
  const { areaId, areaName } = route.params;

  const handleSelect = (deviceType: DeviceType) => {
    navigation.navigate('AddDeviceForm', {
      areaId,
      areaName,
      deviceTypeId: deviceType.id,
      deviceTypeName: deviceType.name,
    });
  };

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ paddingBottom: 32 }}>
      <Text className="text-sm text-gray-500 px-5 pt-4 pb-2">{it.devicePick.hint}</Text>
      {DEVICE_CATEGORIES.map((category) => {
        const types = getDeviceTypesByCategory(category);
        if (types.length === 0) return null;
        return (
          <View key={category} className="mb-6">
            <Text className="text-base font-semibold text-[#A61E1D] px-5 py-2">
              {deviceCategoryLabel[category]}
            </Text>
            <View className="flex-row flex-wrap px-3">
              {types.map((dt) => (
                <TouchableOpacity
                  key={dt.id}
                  onPress={() => handleSelect(dt)}
                  activeOpacity={0.8}
                  className="items-center justify-center bg-white rounded-xl border border-gray-200 m-1.5"
                  style={{ width: CARD_SIZE, height: CARD_SIZE }}
                >
                  <Ionicons name={dt.icon as any} size={32} color="#6B6B6B" />
                  <Text
                    className="text-xs text-gray-700 mt-1.5 text-center px-1"
                    numberOfLines={2}
                  >
                    {dt.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
};

export default SelectDeviceTypeScreen;
