import { Reporter } from '../../src/reporter';
import { ScanResult } from '../../src/types';

describe('Reporter', () => {
  it('should generate markdown report', async () => {
    const reporter = new Reporter();
    const results: ScanResult[] = [
      {
        dependencyInfo: {
          name: 'pkg1',
          version: '1.0.0',
          licenses: 'MIT',
          path: '',
        },
        isAllowed: true,
      },
      {
        dependencyInfo: {
          name: 'pkg2',
          version: '2.0.0',
          licenses: 'GPL',
          path: '',
        },
        isAllowed: false,
        violationReason: 'Denied',
      },
    ];

    const md = await reporter.generateMarkdown(results);
    expect(md).toContain('# Dependency License Report');
    expect(md).toContain('pkg1@1.0.0');
    expect(md).toContain('pkg2@2.0.0');
    expect(md).toContain('Denied');
    expect(md).toContain('Violations');
    expect(md).toContain('Passed');
  });

  it('should generate json report', async () => {
    const reporter = new Reporter();
    const results: ScanResult[] = [
      {
        dependencyInfo: {
          name: 'pkg1',
          version: '1.0.0',
          licenses: 'MIT',
          path: '',
        },
        isAllowed: true,
      },
    ];
    const json = await reporter.generateJson(results);
    const parsed = JSON.parse(json);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].isAllowed).toBe(true);
  });
});
