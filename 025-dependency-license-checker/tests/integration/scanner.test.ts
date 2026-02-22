import { NpmScanner } from '../../src/scanners/npm';
import path from 'path';

describe('NpmScanner Integration', () => {
  it('should scan current project dependencies', async () => {
    const scanner = new NpmScanner();
    const root = path.resolve(__dirname, '../../');
    const applicable = await scanner.isApplicable(root);
    expect(applicable).toBe(true);

    const deps = await scanner.scan(root);
    expect(deps.length).toBeGreaterThan(0);

    // Check for a known dependency (license-checker-rseidelsohn)
    const lic = deps.find((d) => d.name === 'license-checker-rseidelsohn');
    expect(lic).toBeDefined();
    expect(lic?.licenses).toBeDefined();
  }, 30000);
});
