import { createServer } from './server';
import { KVStore } from './store';
import path from 'path';

const args = process.argv.slice(2);
const portArg = args.find((arg) => arg.startsWith('--port='));
const port = portArg ? parseInt(portArg.split('=')[1], 10) : 3000;

const dataArg = args.find((arg) => arg.startsWith('--data='));
const dataFile = dataArg ? dataArg.split('=')[1] : 'store.json';

const store = new KVStore<unknown>(1000); // Default capacity
const server = createServer(store);

const dataPath = path.resolve(process.cwd(), dataFile);

// Load existing data if file exists
store
  .load(dataPath)
  .then(() => {
    console.log(`Loaded store from ${dataPath}`);
  })
  .catch((err: unknown) => {
    if ((err as { code?: string }).code !== 'ENOENT') {
      console.error(
        `Error loading store: ${(err as Error).message || String(err)}`,
      );
    } else {
      console.log('Starting with empty store');
    }
  })
  .finally(() => {
    server.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  });

// Graceful shutdown
const saveStore = async () => {
  try {
    await store.save(dataPath);
    console.log('Store saved.');
  } catch (err) {
    console.error('Failed to save store:', err);
  }
};

process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await saveStore();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nShutting down...');
  await saveStore();
  process.exit(0);
});
