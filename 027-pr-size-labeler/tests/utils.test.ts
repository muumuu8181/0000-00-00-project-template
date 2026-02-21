import { isIgnored } from '../src/utils';

describe('isIgnored', () => {
  test('returns false if no patterns', () => {
    expect(isIgnored('foo.ts', [])).toBe(false);
  });

  test('returns true if matches', () => {
    expect(isIgnored('foo.ts', ['*.ts'])).toBe(true);
    expect(isIgnored('src/foo.ts', ['src/**'])).toBe(true);
  });

  test('returns false if not matches', () => {
    expect(isIgnored('foo.js', ['*.ts'])).toBe(false);
  });

  test('handles multiple patterns', () => {
    expect(isIgnored('foo.js', ['*.ts', '*.js'])).toBe(true);
  });
});
