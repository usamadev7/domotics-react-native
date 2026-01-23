/**
 * HeyGen API Configuration
 * 
 * Replace these with your actual HeyGen API credentials and avatar IDs
 */
export const HEYGEN_CONFIG = {
  // Your HeyGen API key
  API_KEY: process.env.EXPO_PUBLIC_HEYGEN_API_KEY || '',
  
  // Base URL for HeyGen Streaming API
  STREAMING_API_URL: 'wss://api.heygen.com/v1/streaming',
  
  // Avatar IDs - Replace with your actual HeyGen avatar IDs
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
