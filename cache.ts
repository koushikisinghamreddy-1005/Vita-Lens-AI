import { storage } from './utils/storage';

const createTokenCache = () => {
  return {
    getToken: async (key: string) => {
      try {
        const item = await storage.getItem(key);
        if (item) {
          console.log(`${key} was used 🔐 \n`);
        } else {
          console.log('No values stored under key: ' + key);
        }
        return item;
      } catch (error) {
        console.error('Storage get item error: ', error);
        await storage.deleteItem(key);
        return null;
      }
    },
    saveToken: (key: string, token: string) => {
      return storage.setItem(key, token);
    },
  };
};

// Use our wrapper which handles web/native correctly
export const tokenCache = createTokenCache();
