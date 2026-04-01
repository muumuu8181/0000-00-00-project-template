import { Octokit } from "@octokit/rest";

// Initialize Octokit (you might need to provide a token or handle auth)
// For simplicity in this demo, we'll assume public access or token provided via env
const octokit = new Octokit({
  // auth: process.env.GITHUB_TOKEN
});

/**
 * Fetch pull request details
 * @param owner Repository owner
 * @param repo Repository name
 * @param pullNumber Pull request number
 */
export const getPullRequest = async (owner: string, repo: string, pullNumber: number) => {
  try {
    const { data } = await octokit.pulls.get({
      owner,
      repo,
      pull_number: pullNumber,
    });
    return data;
  } catch (error) {
    console.error("Error fetching PR details:", error);
    throw error;
  }
};

/**
 * Extract owner, repo, and PR number from current URL
 * @param url Current page URL
 */
export const parsePRUrl = (url: string) => {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
  if (match) {
    return {
      owner: match[1],
      repo: match[2],
      pullNumber: parseInt(match[3], 10),
    };
  }
  return null;
};
