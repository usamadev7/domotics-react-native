import { HEYGEN_CONFIG } from '../constants/heygen';

/**
 * Utility to check if HeyGen configuration is properly set up
 * Useful for debugging and validation
 */
export const checkHeyGenConfig = () => {
  const issues: string[] = [];
  const warnings: string[] = [];

  // Check API Key
  if (!HEYGEN_CONFIG.API_KEY || HEYGEN_CONFIG.API_KEY.trim() === '') {
    issues.push('HeyGen API Key is missing. Set EXPO_PUBLIC_HEYGEN_API_KEY in your .env file');
  } else if (HEYGEN_CONFIG.API_KEY.includes('your_api_key')) {
    warnings.push('HeyGen API Key appears to be a placeholder. Make sure you\'ve set your actual API key');
  }

  // Check Male Avatar ID
  if (!HEYGEN_CONFIG.AVATAR_IDS.MALE || HEYGEN_CONFIG.AVATAR_IDS.MALE.trim() === '') {
    issues.push('Male Avatar ID is missing. Set EXPO_PUBLIC_HEYGEN_MALE_AVATAR_ID in your .env file');
  } else if (HEYGEN_CONFIG.AVATAR_IDS.MALE.includes('your_male')) {
    warnings.push('Male Avatar ID appears to be a placeholder. Make sure you\'ve set your actual avatar ID');
  }

  // Check Female Avatar ID
  if (!HEYGEN_CONFIG.AVATAR_IDS.FEMALE || HEYGEN_CONFIG.AVATAR_IDS.FEMALE.trim() === '') {
    issues.push('Female Avatar ID is missing. Set EXPO_PUBLIC_HEYGEN_FEMALE_AVATAR_ID in your .env file');
  } else if (HEYGEN_CONFIG.AVATAR_IDS.FEMALE.includes('your_female')) {
    warnings.push('Female Avatar ID appears to be a placeholder. Make sure you\'ve set your actual avatar ID');
  }

  return {
    isValid: issues.length === 0,
    issues,
    warnings,
    config: {
      hasApiKey: !!HEYGEN_CONFIG.API_KEY,
      hasMaleAvatar: !!HEYGEN_CONFIG.AVATAR_IDS.MALE,
      hasFemaleAvatar: !!HEYGEN_CONFIG.AVATAR_IDS.FEMALE,
    },
  };
};

/**
 * Log configuration status to console (for debugging)
 */
export const logHeyGenConfigStatus = () => {
  const status = checkHeyGenConfig();
  
  console.log('=== HeyGen Configuration Status ===');
  console.log('Valid:', status.isValid ? '✅' : '❌');
  
  if (status.issues.length > 0) {
    console.warn('Issues:');
    status.issues.forEach((issue) => console.warn('  -', issue));
  }
  
  if (status.warnings.length > 0) {
    console.warn('Warnings:');
    status.warnings.forEach((warning) => console.warn('  -', warning));
  }
  
  if (status.isValid && status.warnings.length === 0) {
    console.log('✅ All configuration values are set!');
  }
  
  console.log('================================');
  
  return status;
};
