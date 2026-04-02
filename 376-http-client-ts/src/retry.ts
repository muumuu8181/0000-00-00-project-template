/**
 * Executes an async action with retry logic using exponential backoff.
 * @template T The return type of the action.
 * @param action The async action to execute.
 * @param retries The maximum number of retry attempts.
 * @param baseDelay The base delay in milliseconds for backoff.
 * @param shouldRetry A predicate function to determine if an error should trigger a retry.
 * @returns The result of the action.
 * @throws The error if all retries fail or if shouldRetry returns false.
 */
export async function withRetry<T>(
  action: () => Promise<T>,
  retries: number,
  baseDelay: number,
  shouldRetry: (error: any) => boolean = () => true
): Promise<T> {
  let attempts = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      return await action();
    } catch (error) {
      if (attempts >= retries || !shouldRetry(error)) {
        throw error;
      }
      attempts++;
      const delay = baseDelay * Math.pow(2, attempts - 1);
      // Add some jitter
      const jitter = Math.random() * 100;
      await new Promise((resolve) => setTimeout(resolve, delay + jitter));
    }
  }
}
