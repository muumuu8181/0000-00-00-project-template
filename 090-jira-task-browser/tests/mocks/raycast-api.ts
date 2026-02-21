export function getPreferenceValues() {
  return {
    domain: "test.atlassian.net",
    email: "test@example.com",
    apiToken: "token",
  };
}

export const showToast = () => {};
export const Toast = {
  Style: {
    Failure: "Failure",
    Success: "Success",
    Animated: "Animated",
  },
};

export const List = () => null;
export const ActionPanel = () => null;
export const Action = () => null;
export const Icon = {};
export const Color = {};
export const Detail = () => null;
export const Form = () => null;
export const useNavigation = () => ({ pop: () => {} });
