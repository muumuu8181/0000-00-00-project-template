import { run } from './main';

run().catch((error) => {
  console.error('Unhandled error in execution:', error);
  process.exit(1);
});
