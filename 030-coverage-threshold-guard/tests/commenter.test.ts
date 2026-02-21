import { formatComment } from '../src/commenter';
import { CoverageResult } from '../src/logic';

jest.mock('@actions/github', () => ({}), { virtual: true });

describe('formatComment', () => {
  it('should format success comment correctly', () => {
    const result: CoverageResult = {
      current: 85,
      threshold: 80,
      isSuccess: true,
      delta: 5,
    };
    const comment = formatComment(result);
    expect(comment).toContain('✅');
    expect(comment).toContain('**85%**');
    expect(comment).toContain('+5% 📈');
    expect(comment).toContain('Passed');
    expect(comment).not.toContain('Coverage is below the configured threshold');
  });

  it('should format failure comment correctly', () => {
    const result: CoverageResult = {
      current: 75,
      threshold: 80,
      isSuccess: false,
      delta: -5,
    };
    const comment = formatComment(result);
    expect(comment).toContain('❌');
    expect(comment).toContain('**75%**');
    expect(comment).toContain('-5% 📉');
    expect(comment).toContain('Failed');
    expect(comment).toContain('Coverage is below the configured threshold');
  });

  it('should handle no delta', () => {
    const result: CoverageResult = {
      current: 80,
      threshold: 80,
      isSuccess: true,
    };
    const comment = formatComment(result);
    expect(comment).not.toContain('📈');
    expect(comment).not.toContain('📉');
    expect(comment).not.toContain('null%');
  });
});
