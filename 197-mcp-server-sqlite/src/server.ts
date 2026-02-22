import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { SqliteDatabase } from "./db.js";
import {
  ReadQuerySchema,
  WriteQuerySchema,
  ListTablesSchema,
  DescribeTableSchema,
  handleReadQuery,
  handleWriteQuery,
  handleListTables,
  handleDescribeTable,
} from "./tools.js";

export class SqliteServer {
  private server: Server;
  private db: SqliteDatabase;

  constructor(dbPath: string) {
    this.db = new SqliteDatabase(dbPath);
    this.server = new Server(
      {
        name: "sqlite-mcp",
        version: "0.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "read_query",
            description: "Execute a SELECT query on the database",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            inputSchema: zodToJsonSchema(ReadQuerySchema as any),
          },
          {
            name: "write_query",
            description: "Execute an INSERT, UPDATE, or DELETE query on the database",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            inputSchema: zodToJsonSchema(WriteQuerySchema as any),
          },
          {
            name: "list_tables",
            description: "List all tables in the database",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            inputSchema: zodToJsonSchema(ListTablesSchema as any),
          },
          {
            name: "describe_table",
            description: "Get the schema for a specific table",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            inputSchema: zodToJsonSchema(DescribeTableSchema as any),
          },
        ] as unknown as Tool[],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        switch (request.params.name) {
          case "read_query": {
            const args = ReadQuerySchema.parse(request.params.arguments);
            const result = await handleReadQuery(this.db, args);
            return {
              content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
              isError: false,
            };
          }
          case "write_query": {
            const args = WriteQuerySchema.parse(request.params.arguments);
            const result = await handleWriteQuery(this.db, args);
            return {
              content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
              isError: false,
            };
          }
          case "list_tables": {
            const result = await handleListTables(this.db);
            return {
              content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
              isError: false,
            };
          }
          case "describe_table": {
            const args = DescribeTableSchema.parse(request.params.arguments);
            const result = await handleDescribeTable(this.db, args);
            return {
              content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
              isError: false,
            };
          }
          default:
            throw new Error(`Unknown tool: ${request.params.name}`);
        }
      } catch (error) {
        if (error instanceof z.ZodError) {
          throw new Error(`Invalid arguments: ${JSON.stringify(error.issues)}`, { cause: error });
        }
        return {
          content: [
            {
              type: "text",
              text: error instanceof Error ? error.message : String(error),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("SQLite MCP Server running on stdio");
  }

  async close() {
    await this.server.close();
    this.db.close();
  }
}
