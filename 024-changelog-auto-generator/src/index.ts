import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { GitHubService } from './github.js';
import { CommitParser } from './parser.js';
import { ChangelogGenerator } from './generator.js';
import { ChangelogConfig } from './types.js';

async function main() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.REPO_OWNER;
  const repo = process.env.REPO_NAME;

  if (!token || !owner || !repo) {
    console.error('Missing GITHUB_TOKEN, REPO_OWNER, or REPO_NAME in environment');
    process.exit(1);
  }

  const config: ChangelogConfig = {
    owner,
    repo,
    token,
    fromTag: process.env.FROM_TAG,
    toTag: process.env.TO_TAG,
  };

  const github = new GitHubService(config);
  const parser = new CommitParser();
  const generator = new ChangelogGenerator();

  console.log('Fetching commits...');
  try {
    const commits = await github.getCommits();
    console.log(`Fetched ${commits.length} commits.`);

    console.log('Fetching pull requests...');
    const prs = await github.getPullRequests();
    console.log(`Fetched ${prs.length} pull requests.`);

    console.log('Parsing commits...');
    const parsedCommits = await parser.parse(commits);

    console.log('Generating changelog...');
    const markdown = generator.generate(parsedCommits, prs);

    const outputPath = path.join(process.cwd(), 'CHANGELOG.md');
    fs.writeFileSync(outputPath, markdown);
    console.log(`Changelog written to ${outputPath}`);
  } catch (error) {
    console.error('Error generating changelog:', error);
    process.exit(1);
  }
}

main();
