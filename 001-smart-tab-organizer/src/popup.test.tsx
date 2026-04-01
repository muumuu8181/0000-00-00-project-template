import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import IndexPopup from "./popup";

// Mock chrome API
const chromeMock = {
  storage: {
    local: {
      get: vi.fn(),
      set: vi.fn(),
    },
    onChanged: {
      addListener: vi.fn(),
    },
  },
  runtime: {
    sendMessage: vi.fn(),
    getManifest: vi.fn(() => ({ version: "0.0.1" })),
  },
  tabs: {
    query: vi.fn(),
  },
};

// Global assignment
(global as any).chrome = chromeMock;
(global as any).window.close = vi.fn();

describe("IndexPopup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default get mock
    (chrome.storage.local.get as any).mockImplementation((key: string, callback: (res: any) => void) => {
      callback({ [key]: true });
    });
  });

  it("renders correctly", () => {
    render(<IndexPopup />);
    expect(screen.getByText("Smart Tab Organizer")).toBeTruthy();
    expect(screen.getByText("Auto Grouping")).toBeTruthy();
    expect(screen.getByText("v0.0.1")).toBeTruthy();
  });

  it("toggles auto grouping", () => {
    render(<IndexPopup />);

    const checkbox = screen.getByRole("checkbox", { name: /auto grouping/i });
    expect(checkbox).toBeChecked();

    fireEvent.click(checkbox);

    expect(chrome.storage.local.set).toHaveBeenCalledWith({ autoGroupEnabled: false });
    // Should verify state update
    expect(checkbox).not.toBeChecked();
  });

  it("triggers manual grouping", () => {
    render(<IndexPopup />);

    const button = screen.getByText("Group Tabs Now");
    fireEvent.click(button);

    expect(chrome.runtime.sendMessage).toHaveBeenCalledWith({ type: "GROUP_NOW" });
    expect(global.window.close).toHaveBeenCalled();
  });
});
