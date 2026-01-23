/**
 * HeyGen API Configuration
 * 
 * Replace these with your actual HeyGen API credentials and avatar IDs
 */
export const HEYGEN_CONFIG = {
  // Your HeyGen API key
  API_KEY: process.env.EXPO_PUBLIC_HEYGEN_API_KEY || '',
  
  // Base URL for HeyGen Streaming API
  // IMPORTANT: The default URL may be incorrect. You MUST set EXPO_PUBLIC_HEYGEN_STREAMING_URL in your .env file
  // with the correct endpoint from HeyGen documentation.
  // 
  // To find the correct URL:
  // 1. Check your HeyGen dashboard: https://app.heygen.com
  // 2. Review HeyGen API documentation: https://docs.heygen.com
  // 3. Look for "Interactive Avatar" or "Streaming API" endpoints
  // 
  // Common endpoint patterns (verify with HeyGen docs):
  // - wss://api.heygen.com/v1/streaming.create
  // - wss://api.heygen.com/v2/streaming
  // - wss://streaming-api.heygen.com/v1/streaming
  // - wss://api.heygen.com/v1/streaming.create?api_key=...
  //
  // The endpoint typically requires:
  // - WebSocket protocol (wss:// for secure)
  // - API key authentication (may be in URL or headers)
  // - Avatar ID parameter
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
