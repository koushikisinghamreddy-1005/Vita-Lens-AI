import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

export const storage = {
  async setItem(key: string, value: string): Promise<void> {
    try {
      if (isWeb) {
        localStorage.setItem(key, value);
        return;
      }
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.warn(`Storage setItem error for key ${key}:`, error);
      if (isWeb) {
        try {
          localStorage.setItem(key, value);
        } catch (e) {
          console.error('LocalStorage fallback failed:', e);
        }
      }
    }
  },

  async getItem(key: string): Promise<string | null> {
    try {
      if (isWeb) {
        return localStorage.getItem(key);
      }
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.warn(`Storage getItem error for key ${key}:`, error);
      if (isWeb) {
        return localStorage.getItem(key);
      }
      return null;
    }
  },

  async deleteItem(key: string): Promise<void> {
    try {
      if (isWeb) {
        localStorage.removeItem(key);
        return;
      }
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.warn(`Storage deleteItem error for key ${key}:`, error);
      if (isWeb) {
        localStorage.removeItem(key);
      }
    }
  }
};
