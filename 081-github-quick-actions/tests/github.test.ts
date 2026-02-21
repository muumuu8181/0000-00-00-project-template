import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  searchRepositories,
  getMyPullRequests,
  createIssue,
  getNotifications,
  getWorkflowRuns,
  setOctokitInstance,
} from "../src/lib/github";
import { Octokit } from "octokit";

// Mock Octokit
vi.mock("octokit", () => {
  const OctokitMock = vi.fn();
  OctokitMock.prototype.rest = {
    search: {
      repos: vi.fn(),
      issuesAndPullRequests: vi.fn(),
    },
    issues: {
      create: vi.fn(),
    },
    activity: {
      listNotificationsForAuthenticatedUser: vi.fn(),
    },
    actions: {
      listWorkflowRunsForRepo: vi.fn(),
    },
  };
  return { Octokit: OctokitMock };
});

// Mock @raycast/api
vi.mock("@raycast/api", () => ({
  getPreferenceValues: vi.fn(() => ({ token: "fake-token" })),
}));

describe("GitHub Library", () => {
  let octokitMock: any;

  beforeEach(() => {
    vi.clearAllMocks();
    octokitMock = new Octokit();
    setOctokitInstance(octokitMock);
  });

  afterEach(() => {
    setOctokitInstance(null as any);
  });

  it("should search repositories", async () => {
    const mockData = {
      data: {
        items: [
          {
            id: 1,
            name: "repo1",
            full_name: "owner/repo1",
            html_url: "url1",
            description: "desc1",
            owner: { login: "owner", avatar_url: "avatar" },
          },
        ],
      },
    };
    octokitMock.rest.search.repos.mockResolvedValue(mockData);

    const result = await searchRepositories("query");
    expect(octokitMock.rest.search.repos).toHaveBeenCalledWith({
      q: "query",
      sort: "stars",
      order: "desc",
      per_page: 20,
    });
    expect(result).toHaveLength(1);
    expect(result[0].full_name).toBe("owner/repo1");
  });

  it("should handle empty search query", async () => {
    const result = await searchRepositories("");
    expect(result).toEqual([]);
    expect(octokitMock.rest.search.repos).not.toHaveBeenCalled();
  });

  it("should get my pull requests", async () => {
    const mockData = {
      data: {
        items: [
          {
            id: 1,
            number: 101,
            title: "PR Title",
            html_url: "pr_url",
            state: "open",
            user: { login: "me", avatar_url: "avatar" },
            created_at: "date",
            repository_url: "repo_url",
          },
        ],
      },
    };
    octokitMock.rest.search.issuesAndPullRequests.mockResolvedValue(mockData);

    const result = await getMyPullRequests();
    expect(octokitMock.rest.search.issuesAndPullRequests).toHaveBeenCalledWith(
      expect.objectContaining({ q: expect.stringContaining("is:pr") })
    );
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("PR Title");
  });

  it("should create issue", async () => {
    const mockResponse = { data: { html_url: "issue_url" } };
    octokitMock.rest.issues.create.mockResolvedValue(mockResponse);

    const result = await createIssue("owner", "repo", "title", "body");
    expect(octokitMock.rest.issues.create).toHaveBeenCalledWith({
      owner: "owner",
      repo: "repo",
      title: "title",
      body: "body",
    });
    expect(result).toBe("issue_url");
  });

  it("should get notifications", async () => {
    const mockData = {
      data: [
        {
          id: "1",
          subject: { title: "Subject", url: "url", type: "Issue" },
          repository: { full_name: "owner/repo" },
          unread: true,
          updated_at: "date",
        },
      ],
    };
    octokitMock.rest.activity.listNotificationsForAuthenticatedUser.mockResolvedValue(mockData);

    const result = await getNotifications();
    expect(octokitMock.rest.activity.listNotificationsForAuthenticatedUser).toHaveBeenCalled();
    expect(result).toHaveLength(1);
    expect(result[0].unread).toBe(true);
  });

  it("should get workflow runs", async () => {
    const mockData = {
      data: {
        workflow_runs: [
          {
            id: 1,
            name: "CI",
            status: "completed",
            conclusion: "success",
            html_url: "run_url",
            created_at: "date",
          },
        ],
      },
    };
    octokitMock.rest.actions.listWorkflowRunsForRepo.mockResolvedValue(mockData);

    const result = await getWorkflowRuns("owner", "repo");
    expect(octokitMock.rest.actions.listWorkflowRunsForRepo).toHaveBeenCalledWith({
      owner: "owner",
      repo: "repo",
      per_page: 10,
    });
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe("completed");
  });

  it("should handle errors gracefully", async () => {
    octokitMock.rest.search.repos.mockRejectedValue(new Error("API Error"));
    await expect(searchRepositories("query")).rejects.toThrow("API Error");
  });
});
