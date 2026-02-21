import { LinkStatus } from './types';

export class LinkValidator {
  async validate(url: string): Promise<LinkStatus> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      let response = await fetch(url, {
        method: 'HEAD',
        signal: controller.signal,
      });

      // If HEAD is not allowed, try GET
      if (response.status === 405) {
        response = await fetch(url, {
          method: 'GET',
          signal: controller.signal,
        });
      }

      return {
        url,
        statusCode: response.status,
        ok: response.ok,
        statusText: response.statusText,
        redirected: response.redirected,
      };
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        return {
          url,
          statusCode: 408,
          ok: false,
          statusText: 'Timeout',
          error: 'Request timed out',
        };
      }

      // If network error on HEAD, try GET with a fresh controller
      // This handles cases where HEAD might be blocked at network level or server closes connection abruptly on HEAD
      let timeoutId2;
      try {
        const controller2 = new AbortController();
        timeoutId2 = setTimeout(() => controller2.abort(), 10000);

        const response = await fetch(url, {
          method: 'GET',
          signal: controller2.signal,
        });

        clearTimeout(timeoutId2);
        return {
          url,
          statusCode: response.status,
          ok: response.ok,
          statusText: response.statusText,
          redirected: response.redirected,
        };
      } catch (e2: unknown) {
        clearTimeout(timeoutId2);
        // Fallback to original error if GET also fails
      }

      const message = error instanceof Error ? error.message : 'Unknown error';
      return {
        url,
        statusCode: 0,
        ok: false,
        statusText: 'Error',
        error: message,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
