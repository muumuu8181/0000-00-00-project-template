import { parseLcov } from '../src/parser';
import lcovParse from 'lcov-parse';

jest.mock('lcov-parse');

const mockedLcovParse = lcovParse as unknown as jest.Mock;

describe('parseLcov', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should resolve with aggregated coverage summary on success', async () => {
    const mockData = [
      {
        file: 'file1.ts',
        lines: { found: 10, hit: 8, details: [] },
        functions: { found: 5, hit: 5, details: [] },
        branches: { found: 2, hit: 1, details: [] },
      },
      {
        file: 'file2.ts',
        lines: { found: 20, hit: 10, details: [] },
        functions: { found: 5, hit: 0, details: [] },
        branches: { found: 4, hit: 2, details: [] },
      },
    ];

    mockedLcovParse.mockImplementation(
      (path: string, cb: (err: any, data: any) => void) => {
        cb(null, mockData);
      }
    );

    const result = await parseLcov('dummy/path/lcov.info');

    expect(result).toEqual({
      lines: { total: 30, hit: 18, pct: 60 },
      functions: { total: 10, hit: 5, pct: 50 },
      branches: { total: 6, hit: 3, pct: 50 },
    });
    expect(mockedLcovParse).toHaveBeenCalledWith(
      'dummy/path/lcov.info',
      expect.any(Function)
    );
  });

  it('should handle zero totals correctly (100% coverage)', async () => {
    const mockData = [
      {
        file: 'empty.ts',
        lines: { found: 0, hit: 0, details: [] },
        functions: { found: 0, hit: 0, details: [] },
        branches: { found: 0, hit: 0, details: [] },
      },
    ];

    mockedLcovParse.mockImplementation(
      (path: string, cb: (err: any, data: any) => void) => {
        cb(null, mockData);
      }
    );

    const result = await parseLcov('dummy/path/empty.info');

    expect(result).toEqual({
      lines: { total: 0, hit: 0, pct: 100 },
      functions: { total: 0, hit: 0, pct: 100 },
      branches: { total: 0, hit: 0, pct: 100 },
    });
  });

  it('should reject if lcov-parse returns an error', async () => {
    const mockError = new Error('File not found');
    mockedLcovParse.mockImplementation(
      (path: string, cb: (err: any, data: any) => void) => {
        cb(mockError, null);
      }
    );

    await expect(parseLcov('invalid/path.info')).rejects.toThrow(
      'Failed to parse LCOV file: File not found'
    );
  });

  it('should reject if lcov-parse returns empty data', async () => {
    mockedLcovParse.mockImplementation(
      (path: string, cb: (err: any, data: any) => void) => {
        cb(null, []); // Empty array
      }
    );

    await expect(parseLcov('empty/lcov.info')).rejects.toThrow(
      'LCOV file is empty or invalid'
    );
  });
});
