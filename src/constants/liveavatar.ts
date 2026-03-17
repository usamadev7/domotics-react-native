/**
 * LiveAvatar API configuration (replacement for HeyGen Interactive Avatar, sunset Mar 2026).
 * Get API key: https://app.liveavatar.com (or LiveAvatar dashboard).
 * List avatars: GET https://api.liveavatar.com/v1/avatars/public with X-API-KEY.
 */
export const LIVEAVATAR_CONFIG = {
  API_KEY: process.env.EXPO_PUBLIC_LIVEAVATAR_API_KEY || '',
  /** Avatar UUID from list public avatars. */
  AVATAR_IDS: {
    MALE: process.env.EXPO_PUBLIC_LIVEAVATAR_MALE_AVATAR_ID || '',
    FEMALE: process.env.EXPO_PUBLIC_LIVEAVATAR_FEMALE_AVATAR_ID || '',
  },
  /** Optional voice UUID (default_voice.id from avatar list). Leave empty to use avatar default. */
  VOICE_IDS: {
    MALE: process.env.EXPO_PUBLIC_LIVEAVATAR_MALE_VOICE_ID || '',
    FEMALE: process.env.EXPO_PUBLIC_LIVEAVATAR_FEMALE_VOICE_ID || '',
  },
  /** Optional context UUID (create at LiveAvatar dashboard). Instructs avatar how to behave. */
  CONTEXT_ID: process.env.EXPO_PUBLIC_LIVEAVATAR_CONTEXT_ID || '',
};

export type AgentGender = 'male' | 'female';
