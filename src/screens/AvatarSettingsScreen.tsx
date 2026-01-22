import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { storage } from '../utils/storage';

type AvatarSettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AvatarSettings'>;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 48; // Screen width minus padding
const CARD_SPACING = 16;
const AVATAR_STORAGE_KEY = 'selected_avatar';

// Placeholder GIF URLs - Replace these with your actual animated GIF URLs
const MALE_AGENT_GIF = 'https://cliply.co/wp-content/uploads/2020/08/442008112_GLANCING_AVATAR_3D_400px.gif';
const FEMALE_AGENT_GIF = 'https://cliply.co/wp-content/uploads/2020/10/442010362_WINKING_AVATAR_3D_400px.gif';

const AvatarSettingsScreen: React.FC<AvatarSettingsScreenProps> = ({ navigation }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const avatars = [
    {
      id: 'male',
      label: 'Male Agent',
      gifUrl: MALE_AGENT_GIF,
    },
    {
      id: 'female',
      label: 'Female Agent',
      gifUrl: FEMALE_AGENT_GIF,
    },
  ];

  // Load saved avatar selection on mount
  useEffect(() => {
    const loadSavedAvatar = async () => {
      try {
        const savedAvatar = await storage.getItem(AVATAR_STORAGE_KEY);
        if (savedAvatar) {
          const index = avatars.findIndex((avatar) => avatar.id === savedAvatar);
          if (index !== -1) {
            setSelectedIndex(index);
            // Scroll to saved avatar after a short delay to ensure layout is ready
            setTimeout(() => {
              scrollViewRef.current?.scrollTo({
                x: index * (CARD_WIDTH + CARD_SPACING),
                animated: false,
              });
            }, 100);
          }
        }
      } catch (error) {
        console.error('Error loading saved avatar:', error);
      }
    };

    loadSavedAvatar();
  }, []);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const calculatedIndex = Math.round(contentOffsetX / (CARD_WIDTH + CARD_SPACING));
    // Clamp index to valid range and only update if different
    const newIndex = Math.max(0, Math.min(calculatedIndex, avatars.length - 1));
    if (newIndex !== selectedIndex) {
      setSelectedIndex(newIndex);
    }
  };

  const handleSave = async () => {
    const selectedGender = avatars[selectedIndex].id;
    try {
      await storage.setItem(AVATAR_STORAGE_KEY, selectedGender);
      console.log('Gender selected and saved:', selectedGender);
      navigation.goBack();
    } catch (error) {
      console.error('Error saving avatar:', error);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 py-8">
        {/* Header */}
        <View className="mb-8">
          <Text className="text-3xl font-semibold text-gray-900 mb-2">Your Avatar</Text>
          <Text className="text-base text-gray-600">
            Swipe to choose your agent's avatar
          </Text>
        </View>

        {/* Swipeable Cards Container */}
        <View className="mb-8">
          <ScrollView
            ref={scrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_WIDTH + CARD_SPACING}
            decelerationRate="fast"
            onScroll={handleScroll}
            scrollEventThrottle={16}
            contentContainerStyle={{
              paddingHorizontal: 0,
            }}
            className="mb-6"
          >
            {avatars.map((avatar, index) => (
              <View
                key={avatar.id}
                style={{
                  width: CARD_WIDTH,
                  marginRight: index < avatars.length - 1 ? CARD_SPACING : 0,
                }}
                className="overflow-hidden"
              >
                {/* GIF Container */}
                <View className="w-full h-96 justify-center items-center overflow-hidden rounded-3xl relative">
                  <Image
                    source={{ uri: avatar.gifUrl }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                  
                  {/* Red Checkmark on Selected Avatar - Only show on selected card */}
                  {selectedIndex === index ? (
                    <View className="absolute top-4 right-4 w-10 h-10 bg-red-800 rounded-full justify-center items-center shadow-lg z-10">
                      <Ionicons name="checkmark" size={24} color="#FFFFFF" />
                    </View>
                  ) : null}
                </View>

                {/* Agent Name - Futuristic Style */}
                <View className="mt-6 items-center">
                  <Text className="text-3xl font-semibold text-gray-900 tracking-wide">
                    {avatar.id === 'male' ? 'Male' : 'Female'}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Pagination Indicators */}
          <View className="flex-row justify-center items-center gap-2">
            {avatars.map((_, index) => (
              <View
                key={index}
                className={`h-2 rounded-full ${
                  index === selectedIndex ? 'bg-red-800 w-8' : 'bg-gray-300 w-2'
                }`}
              />
            ))}
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          className="bg-red-800 h-14 rounded-xl justify-center items-center mt-4"
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text className="text-base font-semibold text-white">Save</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default AvatarSettingsScreen;
