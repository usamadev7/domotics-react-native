/**
 * HeyGen API Configuration
 *
 * Replace these with your actual HeyGen API credentials and avatar IDs
 */
export const HEYGEN_CONFIG = {
  // Your HeyGen API key
  API_KEY: process.env.EXPO_PUBLIC_HEYGEN_API_KEY || '',

  // Avatar IDs - Use avatar name from HeyGen dashboard (e.g. Wayne_20240711)
  AVATAR_IDS: {
    MALE: process.env.EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID || '',
    FEMALE: process.env.EXPO_PUBLIC_HEYGEN_FEMALE_AVATAR_ID || '',
  },

  // Audio configuration
  AUDIO: {
    SAMPLE_RATE: 16000,
    CHANNELS: 1,
    BIT_DEPTH: 16,
  },
};

export type AgentGender = 'male' | 'female';
