import { vi } from 'vitest';

const chromeMock = {
  storage: {
    local: {
      get: vi.fn(),
      set: vi.fn(),
    },
  },
  declarativeNetRequest: {
    getDynamicRules: vi.fn(),
    updateDynamicRules: vi.fn(),
    RuleActionType: { BLOCK: 'block' },
    ResourceType: { MAIN_FRAME: 'main_frame' },
  },
  alarms: {
    create: vi.fn(),
    clear: vi.fn(),
    onAlarm: {
      addListener: vi.fn(),
    },
  },
  runtime: {
    sendMessage: vi.fn(),
    onMessage: {
      addListener: vi.fn(),
    },
  },
  notifications: {
    create: vi.fn(),
  },
};

vi.stubGlobal('chrome', chromeMock);
