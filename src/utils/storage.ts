// Storage utility with fallback to in-memory storage
// Once expo-secure-store is installed, it will automatically use persistent storage

let inMemoryStorage: Record<string, string> = {};
let SecureStore: typeof import('expo-secure-store') | null = null;

// Try to load expo-secure-store, fallback to null if not available
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  SecureStore = require('expo-secure-store');
} catch (error) {
  // expo-secure-store not installed, will use in-memory storage
  console.warn('expo-secure-store not available, using in-memory storage. Install it with: npx expo install expo-secure-store');
}

export const storage = {
  async getItem(key: string): Promise<string | null> {
    if (SecureStore) {
      try {
        return await SecureStore.getItemAsync(key);
      } catch (error) {
        console.warn('SecureStore getItem failed, using in-memory storage:', error);
        return inMemoryStorage[key] || null;
      }
    }
    return inMemoryStorage[key] || null;
  },

  async setItem(key: string, value: string): Promise<void> {
    if (SecureStore) {
      try {
        await SecureStore.setItemAsync(key, value);
        return;
      } catch (error) {
        console.warn('SecureStore setItem failed, using in-memory storage:', error);
      }
    }
    inMemoryStorage[key] = value;
  },

  async removeItem(key: string): Promise<void> {
    if (SecureStore) {
      try {
        await SecureStore.deleteItemAsync(key);
        return;
      } catch (error) {
        console.warn('SecureStore removeItem failed, using in-memory storage:', error);
      }
    }
    delete inMemoryStorage[key];
  },
};
