import 'dotenv/config';
import { StaleBranchNotifier } from './notifier';

const main = async () => {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.REPO_OWNER;
  const repo = process.env.REPO_NAME;
  const staleDays = parseInt(process.env.STALE_DAYS || '30', 10);
  const dryRun = process.env.DRY_RUN === 'true';

  if (!token || !owner || !repo) {
    console.error(
      'Missing required environment variables: GITHUB_TOKEN, REPO_OWNER, REPO_NAME'
    );
    process.exit(1);
  }

  const notifier = new StaleBranchNotifier({
    githubToken: token,
    owner,
    repo,
    staleDays,
    dryRun,
  });

  try {
    await notifier.run();
  } catch (error) {
    console.error('Failed to run notifier:', error);
    process.exit(1);
  }
};

main();
