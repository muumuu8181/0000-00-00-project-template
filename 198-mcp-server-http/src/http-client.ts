import { request } from 'undici';
import { XMLParser } from 'fast-xml-parser';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD';

export interface HttpRequestOptions {
  url: string;
  method: HttpMethod;
  headers?: Record<string, string>;
  body?: string | Record<string, unknown>;
  timeout?: number;
}

export interface HttpResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
  rawBody: string;
}

const xmlParser = new XMLParser();

export class HttpClient {
  async makeRequest(options: HttpRequestOptions): Promise<HttpResponse> {
    const { url, method, headers = {}, body, timeout = 10000 } = options;

    let requestBody: string | undefined;
    if (body) {
      if (typeof body === 'string') {
        requestBody = body;
      } else {
        requestBody = JSON.stringify(body);
        // Automatically set Content-Type to application/json if not present
        const hasContentType = Object.keys(headers).some(
          (k) => k.toLowerCase() === 'content-type',
        );
        if (!hasContentType) {
          headers['Content-Type'] = 'application/json';
        }
      }
    }

    try {
      const {
        statusCode,
        headers: responseHeaders,
        body: responseBodyStream,
      } = await request(url, {
        method,
        headers,
        body: requestBody,
        headersTimeout: timeout,
        bodyTimeout: timeout,
        maxRedirections: 5,
      });

      const rawBody = await responseBodyStream.text();
      let parsedBody: unknown = rawBody;

      const contentType = (
        (responseHeaders['content-type'] as string) || ''
      ).toLowerCase();

      if (contentType.includes('application/json')) {
        try {
          parsedBody = JSON.parse(rawBody);
        } catch {
          // Keep as string if parsing fails
        }
      } else if (
        contentType.includes('application/xml') ||
        contentType.includes('text/xml')
      ) {
        try {
          parsedBody = xmlParser.parse(rawBody);
        } catch {
          // Keep as string if parsing fails
        }
      }

      // Convert headers to record
      const cleanHeaders: Record<string, string | string[] | undefined> = {};
      for (const [key, value] of Object.entries(responseHeaders)) {
        cleanHeaders[key] = value;
      }

      return {
        status: statusCode,
        headers: cleanHeaders,
        body: parsedBody,
        rawBody,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Request failed: ${error.message}`, { cause: error });
      }
      throw new Error('Request failed with unknown error', { cause: error });
    }
  }
}
