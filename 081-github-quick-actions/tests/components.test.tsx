// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, waitFor, screen } from "@testing-library/react";
import React from "react";
import Command from "../src/open-prs";
import * as github from "../src/lib/github";

vi.mock("../src/lib/github");

describe("Open PRs Command", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders loaded PRs", async () => {
    const mockPRs = [
      {
        id: 1,
        title: "Test PR",
        number: 123,
        repository_url: "https://api.github.com/repos/owner/repo",
        html_url: "http://github.com/owner/repo/pull/123",
        state: "open",
        created_at: new Date().toISOString(),
        user: { login: "user", avatar_url: "url" },
      },
    ];
    (github.getMyPullRequests as any).mockResolvedValue(mockPRs);

    render(<Command />);

    await waitFor(() => {
      expect(screen.getByTestId("list")).toHaveAttribute("data-loading", "false");
    });

    // Check if item is rendered
    expect(screen.getByText("Test PR")).toBeTruthy();
    expect(screen.getByText("#123 in owner/repo")).toBeTruthy();
  });
});
