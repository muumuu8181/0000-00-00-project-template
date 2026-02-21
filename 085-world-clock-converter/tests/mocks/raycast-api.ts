// Mock implementation of LocalStorage for testing
export const LocalStorage = {
  getItem: async (key: string) => {
    return null;
  },
  setItem: async (key: string, value: string) => {
    return;
  },
};
