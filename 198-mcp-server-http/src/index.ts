#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { HttpClient, HttpMethod } from './http-client.js';
import { HttpRequestSchema } from './schemas.js';

const server = new Server(
  {
    name: 'mcp-server-http',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

const httpClient = new HttpClient();

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'http_request',
        description:
          'Make an HTTP request with support for methods, headers, auth, and body. Returns structured results including status, headers, and parsed body (JSON/XML).',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'The URL to make the request to',
            },
            method: {
              type: 'string',
              enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD'],
              description: 'The HTTP method to use',
            },
            headers: {
              type: 'object',
              additionalProperties: { type: 'string' },
              description: 'Optional headers to include in the request',
            },
            body: {
              oneOf: [{ type: 'string' }, { type: 'object' }],
              description:
                'Optional body for the request. Can be a string or a JSON object',
            },
            timeout: {
              type: 'number',
              description: 'Optional timeout in milliseconds (default: 10000)',
            },
          },
          required: ['url', 'method'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== 'http_request') {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const validationResult = HttpRequestSchema.safeParse(
    request.params.arguments,
  );

  if (!validationResult.success) {
    throw new Error(
      `Invalid arguments: ${validationResult.error.errors
        .map((e) => `${e.path.join('.')}: ${e.message}`)
        .join(', ')}`,
    );
  }

  const { url, method, headers, body, timeout } = validationResult.data;

  try {
    const response = await httpClient.makeRequest({
      url,
      method: method as HttpMethod,
      headers,
      body,
      timeout,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  } catch (error) {
    if (error instanceof Error) {
      return {
        content: [
          {
            type: 'text',
            text: `Request failed: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
    return {
        content: [
            {
                type: 'text',
                text: 'Request failed with unknown error',
            }
        ],
        isError: true,
    }
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
