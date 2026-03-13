// Storage utility with fallback to in-memory storage
// Sensitive keys are stored in SecureStore; larger app data goes to AsyncStorage.

let inMemoryStorage: Record<string, string> = {};
let SecureStore: any = null;
let AsyncStorage: any = null;

const SECURE_KEYS = new Set(['auth_token', 'auth_credentials']);

// Try to load expo-secure-store, fallback to null if not available
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  SecureStore = require('expo-secure-store');
} catch (error) {
  // expo-secure-store not installed, will use in-memory storage
  console.warn('expo-secure-store not available, using in-memory storage. Install it with: npx expo install expo-secure-store');
}

// Try to load async storage for regular data
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (error) {
  console.warn(
    '@react-native-async-storage/async-storage not available, using in-memory storage. Install it with: npx expo install @react-native-async-storage/async-storage'
  );
}

export const storage = {
  async getItem(key: string): Promise<string | null> {
    if (SECURE_KEYS.has(key) && SecureStore) {
      try {
        return await SecureStore.getItemAsync(key);
      } catch (error) {
        console.warn('SecureStore getItem failed, using in-memory storage:', error);
        return inMemoryStorage[key] || null;
      }
    }
    if (AsyncStorage) {
      try {
        return await AsyncStorage.getItem(key);
      } catch (error) {
        console.warn('AsyncStorage getItem failed, using in-memory storage:', error);
      }
    }
    return inMemoryStorage[key] || null;
  },

  async setItem(key: string, value: string): Promise<void> {
    if (SECURE_KEYS.has(key) && SecureStore) {
      try {
        await SecureStore.setItemAsync(key, value);
        return;
      } catch (error) {
        console.warn('SecureStore setItem failed, using in-memory storage:', error);
      }
    }
    if (AsyncStorage) {
      try {
        await AsyncStorage.setItem(key, value);
        return;
      } catch (error) {
        console.warn('AsyncStorage setItem failed, using in-memory storage:', error);
      }
    }
    inMemoryStorage[key] = value;
  },

  async removeItem(key: string): Promise<void> {
    if (SECURE_KEYS.has(key) && SecureStore) {
      try {
        await SecureStore.deleteItemAsync(key);
        return;
      } catch (error) {
        console.warn('SecureStore removeItem failed, using in-memory storage:', error);
      }
    }
    if (AsyncStorage) {
      try {
        await AsyncStorage.removeItem(key);
        return;
      } catch (error) {
        console.warn('AsyncStorage removeItem failed, using in-memory storage:', error);
      }
    }
    delete inMemoryStorage[key];
  },
};
