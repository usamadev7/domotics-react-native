/**
 * HeyGen API Configuration
 * 
 * Replace these with your actual HeyGen API credentials and avatar IDs
 */
export const HEYGEN_CONFIG = {
  // Your HeyGen API key
  API_KEY: process.env.EXPO_PUBLIC_HEYGEN_API_KEY || '',
  
  // Base URL for HeyGen Streaming API
  // NOTE: This URL may need to be updated based on HeyGen's actual API endpoint
  // Check HeyGen documentation for the correct WebSocket URL
  // Common formats:
  // - wss://api.heygen.com/v1/streaming
  // - wss://api.heygen.com/v2/streaming/create
  // - wss://streaming.heygen.com/v1/streaming
  STREAMING_API_URL: process.env.EXPO_PUBLIC_HEYGEN_STREAMING_URL || 'wss://api.heygen.com/v1/streaming',
  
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
