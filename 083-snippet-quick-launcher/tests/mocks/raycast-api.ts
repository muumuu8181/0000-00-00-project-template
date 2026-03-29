export const LocalStorage = {
  getItem: async (key: string) => undefined,
  setItem: async (key: string, value: any) => {},
  removeItem: async (key: string) => {},
  clear: async () => {},
};

export const Clipboard = {
  copy: async (text: string) => {},
  paste: async (text: string) => {},
};

export const Toast = {
  Style: {
    Success: 'Success',
    Failure: 'Failure',
    Animated: 'Animated',
  },
};

export const showToast = async (options: any) => {};

export function getPreferenceValues() {
  return {};
}
