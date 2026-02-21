import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { searchIssues, getAssignedIssues } from "../src/api/jira";
import { JiraIssue } from "../src/types";

// Mock Raycast API
vi.mock("@raycast/api", () => ({
  getPreferenceValues: () => ({
    domain: "test.atlassian.net",
    email: "test@example.com",
    apiToken: "token",
  }),
}));

const mockIssues: JiraIssue[] = [
  {
    id: "10001",
    key: "TEST-1",
    fields: {
      summary: "Test Issue 1",
      issuetype: { name: "Bug" },
      status: { name: "To Do", statusCategory: { colorName: "blue-gray" } },
      priority: { name: "High" },
      assignee: { displayName: "Tester", avatarUrls: { "48x48": "url" } },
      created: "2023-01-01",
      updated: "2023-01-02",
      description: "Description",
    },
  },
];

describe("Jira API", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("searchIssues fetches issues correctly", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ issues: mockIssues, total: 1 }),
    });

    const results = await searchIssues('project = TEST');

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("https://test.atlassian.net/rest/api/3/search"),
      expect.objectContaining({
        headers: expect.objectContaining({
          "Authorization": expect.stringContaining("Basic "),
        }),
      })
    );
    expect(results).toHaveLength(1);
    expect(results[0].key).toBe("TEST-1");
  });

  it("getAssignedIssues calls search with specific JQL", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ issues: mockIssues, total: 1 }),
    });

    await getAssignedIssues();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("assignee%20%3D%20currentUser()"), // encoded JQL
      expect.any(Object)
    );
  });

  it("handles API errors", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      statusText: "Bad Request",
      text: async () => "Invalid JQL",
    });

    await expect(searchIssues("bad jql")).rejects.toThrow("Jira API Error: 400 Bad Request - Invalid JQL");
  });
});
