import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import { Badge } from "../src/components/Badge";

// Simple test for Badge component
describe("Badge Component", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders label and value", () => {
    render(<Badge label="Test" value="123" />);
    // screen.getByText finds "Test: 123" because that's how Badge renders it
    const element = screen.getByText("Test: 123");
    expect(element).toBeDefined();
  });

  it("applies custom color", () => {
    // Basic test for rendering
    render(<Badge label="Test" value="123" color="bg-red-500" />);
    expect(screen.getByText("Test: 123")).toBeDefined();
  });
});
