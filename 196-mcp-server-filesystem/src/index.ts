import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { FileSystemManager } from './lib/filesystem.js';
import { FileWatcher } from './lib/watcher.js';
import { PathValidator } from './lib/path-validator.js';
import { RateLimiter } from './lib/rate-limiter.js';
import { fileURLToPath } from 'url';

export function createServer(): McpServer {
  // Initialize components
  // These will read process.env at the time of createServer call
  const validator = new PathValidator();
  const rateLimiter = new RateLimiter();
  const fsManager = new FileSystemManager(validator);
  const watcher = new FileWatcher(validator);

  // Create server
  const server = new McpServer({
    name: 'mcp-server-filesystem',
    version: '1.0.0',
  });

  function checkRateLimit(): void {
    if (!rateLimiter.check()) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
  }

  // Register Tools

  server.tool(
    'read_file',
    'Read the complete contents of a file as a string',
    { path: z.string() },
    async ({ path }) => {
      checkRateLimit();
      const content = await fsManager.readFile(path);
      return {
        content: [{ type: 'text', text: content }],
      };
    },
  );

  server.tool(
    'write_file',
    'Write content to a file (overwrites existing)',
    { path: z.string(), content: z.string() },
    async ({ path, content }) => {
      checkRateLimit();
      await fsManager.writeFile(path, content);
      return {
        content: [{ type: 'text', text: `Successfully wrote to ${path}` }],
      };
    },
  );

  server.tool(
    'list_directory',
    'List files and directories in a path',
    { path: z.string() },
    async ({ path }) => {
      checkRateLimit();
      const items = await fsManager.listDirectoryDetailed(path);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(items, null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    'delete_file',
    'Delete a file or directory',
    { path: z.string() },
    async ({ path }) => {
      checkRateLimit();
      await fsManager.deleteFile(path);
      return {
        content: [{ type: 'text', text: `Successfully deleted ${path}` }],
      };
    },
  );

  server.tool(
    'search_files',
    'Search for a text pattern in all files within a directory',
    { path: z.string(), query: z.string() },
    async ({ path, query }) => {
      checkRateLimit();
      const results = await fsManager.searchFiles(path, query);
      return {
        content: [
          {
            type: 'text',
            text: results.length > 0 ? results.join('\n') : 'No matches found',
          },
        ],
      };
    },
  );

  server.tool(
    'watch_directory',
    'Start watching a directory for changes. Changes are logged to stderr.',
    { path: z.string() },
    async ({ path }) => {
      checkRateLimit();
      watcher.watch(path, (event, filepath) => {
        console.error(`[Watcher] ${event}: ${filepath}`);
      });
      return {
        content: [
          {
            type: 'text',
            text: `Started watching ${path}. Changes will be logged to stderr.`,
          },
        ],
      };
    },
  );

  server.tool(
    'set_permissions',
    'Set file permissions (chmod)',
    { path: z.string(), mode: z.union([z.string(), z.number()]) },
    async ({ path, mode }) => {
      checkRateLimit();
      await fsManager.setPermissions(path, mode);
      return {
        content: [{ type: 'text', text: `Successfully set permissions for ${path} to ${mode}` }],
      };
    },
  );

  return server;
}

// Start server
async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Filesystem Server running on stdio');
}

// Only run if main module
const currentFilePath = fileURLToPath(import.meta.url);
if (process.argv[1] === currentFilePath) {
  main().catch((error) => {
    console.error('Fatal error in main():', error);
    process.exit(1);
  });
}
