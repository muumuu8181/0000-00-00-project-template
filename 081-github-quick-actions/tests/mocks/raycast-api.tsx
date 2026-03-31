// Mock implementation of @raycast/api for tests
import React from 'react';

export const getPreferenceValues = () => ({ token: "mock-token" });

export const showToast = () => {};

export const Toast = {
  Style: {
    Success: "success",
    Failure: "failure",
    Animated: "animated",
  },
};

export const Action = {
  OpenInBrowser: () => null,
  CopyToClipboard: () => null,
  SubmitForm: () => null,
  Push: () => null,
};

export const ActionPanel = ({ children }: any) => <>{children}</>;

export const List = ({ children, isLoading, onSearchTextChange }: any) => (
  <div data-testid="list" data-loading={isLoading ? "true" : "false"}>
    {children}
    {onSearchTextChange && <input data-testid="search-input" onChange={(e) => onSearchTextChange(e.target.value)} />}
  </div>
);
List.Item = ({ title, subtitle }: any) => (
  <div data-testid="list-item">
    <span data-testid="item-title">{title}</span>
    <span data-testid="item-subtitle">{subtitle}</span>
  </div>
);

export const Form = ({ children, isLoading }: any) => (
  <form data-testid="form" data-loading={isLoading ? "true" : "false"}>
    {children}
  </form>
);
Form.TextField = ({ id, value, onChange }: any) => <input data-testid={`field-${id}`} value={value} onChange={onChange} />;
Form.TextArea = ({ id, value, onChange }: any) => <textarea data-testid={`field-${id}`} value={value} onChange={onChange} />;

export const useNavigation = () => ({ pop: () => {}, push: () => {} });

export const Icon = {
  Circle: "circle",
  CheckCircle: "check-circle",
  CircleProgress100: "circle-progress-100",
};
