import { describe, it, expect, vi, beforeEach } from "vitest";
import { JiraClient } from "../src/lib/jira";
import { authorize } from "../src/lib/oauth";

const mocks = vi.hoisted(() => {
  return {
    getPreferenceValues: vi.fn(() => ({
      domain: "example",
      clientId: "cid",
      clientSecret: "sec",
    })),
    authorize: vi.fn(),
    fetch: vi.fn(),
  }
});

// Mock @raycast/api
vi.mock("@raycast/api", () => ({
  getPreferenceValues: mocks.getPreferenceValues,
  OAuth: {
    PKCEClient: class {
      getTokens = vi.fn();
      authorizationRequest = vi.fn();
      authorize = vi.fn();
      setTokens = vi.fn();
    },
    RedirectMethod: { Web: "web" },
  },
  environment: {
    isDevelopment: true,
  }
}));

// Mock oauth module
vi.mock("../src/lib/oauth", () => ({
  authorize: mocks.authorize,
}));

vi.stubGlobal("fetch", mocks.fetch);

describe("JiraClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.authorize.mockResolvedValue("mock-access-token");
  });

  it("searchIssues should call fetch with correct URL and headers", async () => {
    // 1. accessible-resources (for Cloud ID)
    // 2. search endpoint

    mocks.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: "cloud-123", name: "My Jira" }],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ issues: [], total: 0 }),
      });

    const client = new JiraClient();
    const result = await client.searchIssues("test");

    expect(mocks.authorize).toHaveBeenCalled();
    expect(mocks.fetch).toHaveBeenCalledTimes(2);

    // Check first call (accessible-resources)
    expect(mocks.fetch).toHaveBeenNthCalledWith(1, "https://api.atlassian.com/oauth/token/accessible-resources", expect.objectContaining({
      headers: expect.objectContaining({ Authorization: "Bearer mock-access-token" })
    }));

    // Check second call (search)
    expect(mocks.fetch).toHaveBeenNthCalledWith(2, expect.stringContaining("/ex/jira/cloud-123/rest/api/3/search"), expect.anything());
  });

  it("logWork should post worklog", async () => {
     mocks.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: "cloud-123" }],
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({}), // worklog response
      });

      const client = new JiraClient();
      await client.addWorklog("ISSUE-1", 3600, "Did stuff");

      expect(mocks.fetch).toHaveBeenLastCalledWith(
          expect.stringContaining("/worklog"),
          expect.objectContaining({
              method: "POST",
              body: expect.stringContaining('"timeSpentSeconds":3600')
          })
      );
  });
});
