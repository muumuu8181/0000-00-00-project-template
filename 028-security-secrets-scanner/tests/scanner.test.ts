import { Scanner } from '../src/scanner';

describe('Scanner', () => {
  let scanner: Scanner;

  beforeEach(() => {
    scanner = new Scanner();
  });

  it('should return empty array for clean content', () => {
    const findings = scanner.scanContent('const x = 10;\nconsole.log(x);');
    expect(findings).toHaveLength(0);
  });

  it('should detect AWS Access Key ID', () => {
    const content = 'AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE';
    const findings = scanner.scanContent(content);

    expect(findings).toHaveLength(1);
    expect(findings[0].patternName).toBe('AWS Access Key ID');
    expect(findings[0].match).toBe('AKIAIOSFODNN7EXAMPLE');
    expect(findings[0].line).toBe(1);
  });

  it('should detect AWS Secret Access Key', () => {
    const content = 'AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY';
    const findings = scanner.scanContent(content);

    expect(findings).toHaveLength(1);
    expect(findings[0].patternName).toBe('AWS Secret Access Key');
  });

  it('should detect Google API Key', () => {
    const content = 'const GOOGLE_API_KEY = "AIzaSyD-5_randomCharsHere12345678901234";';
    const findings = scanner.scanContent(content);

    expect(findings).toHaveLength(1);
    expect(findings[0].patternName).toBe('Google API Key');
  });

  it('should detect Slack Token', () => {
    const content = 'xoxb-1234567890-123456789012-abcdef123456';
    const findings = scanner.scanContent(content);

    expect(findings).toHaveLength(1);
    expect(findings[0].patternName).toBe('Slack Token');
  });

  it('should detect Private Key Block', () => {
    const content = '-----BEGIN RSA PRIVATE KEY-----';
    const findings = scanner.scanContent(content);

    expect(findings).toHaveLength(1);
    expect(findings[0].patternName).toBe('Private Key');
  });

  it('should detect high entropy generic secret', () => {
    // 40 random chars, high entropy
    const secret = 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8S9t0';
    const content = `const secret = "${secret}";`;
    const findings = scanner.scanContent(content);

    // Should match Generic API Key or potentially trigger specific pattern if it matches
    // But this one is just generic alphanumeric
    expect(findings.length).toBeGreaterThan(0);
    const finding = findings.find((f) => f.match === secret);
    expect(finding).toBeDefined();
    expect(finding?.entropy).toBeGreaterThan(4.5);
  });

  it('should ignore low entropy generic strings', () => {
    // 32 chars of repeating pattern
    const notSecret = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
    const content = `const key = "${notSecret}";`;
    const findings = scanner.scanContent(content);

    // Should NOT match Generic API Key because entropy is 0
    // But regex `[a-zA-Z0-9]{32,45}` matches it.
    // Logic should filter it out.
    expect(findings).toHaveLength(0);
  });

  it('should report correct line and column', () => {
    const content = `line 1
line 2
var key = "AKIAIOSFODNN7EXAMPLE";`;

    const findings = scanner.scanContent(content);
    expect(findings).toHaveLength(1);
    expect(findings[0].line).toBe(3);
    // "var key = \"" is 11 chars. Match starts at index 11 (0-based) -> col 12?
    // "var key = " is 10 chars. Quote is 11th char (index 10). Key starts at index 11.
    // Wait, let's count:
    // v a r   k e y   =   " A K I ...
    // 0 1 2 3 4 5 6 7 8 9 0 1 2 ...
    // index 11 is 'A'.
    // findings[0].column should be index + 1 = 12.
    expect(findings[0].column).toBe(12);
  });
});
