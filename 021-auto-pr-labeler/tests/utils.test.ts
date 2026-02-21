import { parseConfig, matchFile, matchRegex } from '../src/utils';

describe('Utils', () => {
  describe('parseConfig', () => {
    it('should parse valid YAML config', () => {
      const yaml = `
rules:
  - labels: ["bug"]
    files: ["src/**/*.ts"]
`;
      const config = parseConfig(yaml);
      expect(config.rules).toHaveLength(1);
      expect(config.rules[0].labels).toEqual(['bug']);
      expect(config.rules[0].files).toEqual(['src/**/*.ts']);
    });

    it('should parse simplified array format', () => {
        const yaml = `
- labels: ["bug"]
  files: ["src/**/*.ts"]
`;
        const config = parseConfig(yaml);
        expect(config.rules).toHaveLength(1);
    });

    it('should throw error for invalid config', () => {
      const yaml = `invalid`;
      expect(() => parseConfig(yaml)).toThrow();
    });
  });

  describe('matchFile', () => {
    it('should match glob pattern', () => {
      expect(matchFile('src/foo.ts', ['src/**/*.ts'])).toBe(true);
    });

    it('should not match invalid pattern', () => {
      expect(matchFile('src/foo.js', ['src/**/*.ts'])).toBe(false);
    });
  });

  describe('matchRegex', () => {
    it('should match regex', () => {
      expect(matchRegex('fix: bug', '^fix:.*')).toBe(true);
    });

    it('should not match invalid regex', () => {
      expect(matchRegex('feat: feature', '^fix:.*')).toBe(false);
    });

    it('should return false for invalid regex pattern', () => {
        // console.error is mocked to silence output? No, but expected to return false.
        expect(matchRegex('foo', '[')).toBe(false);
    });
  });
});
