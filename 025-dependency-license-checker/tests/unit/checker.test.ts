import { LicenseChecker } from '../../src/checker';
import { Config, DependencyInfo } from '../../src/types';

describe('LicenseChecker', () => {
  it('should allow listed licenses', async () => {
    const config: Config = { allowList: ['MIT'], denyList: [], scanPath: '.' };
    const checker = new LicenseChecker(config);
    const deps: DependencyInfo[] = [
      { name: 'test', licenses: 'MIT', path: '' },
    ];
    const results = await checker.check(deps);
    expect(results[0].isAllowed).toBe(true);
  });

  it('should deny listed licenses', async () => {
    const config: Config = {
      allowList: [],
      denyList: ['GPL-2.0'],
      scanPath: '.',
    };
    const checker = new LicenseChecker(config);
    const deps: DependencyInfo[] = [
      { name: 'test', licenses: 'GPL-2.0', path: '' },
    ];
    const results = await checker.check(deps);
    expect(results[0].isAllowed).toBe(false);
    expect(results[0].violationReason).toContain('deny list');
  });

  it('should handle complex SPDX expressions (OR)', async () => {
    const config: Config = { allowList: ['MIT'], denyList: [], scanPath: '.' };
    const checker = new LicenseChecker(config);
    // (MIT OR GPL-2.0) satisfies MIT
    const deps: DependencyInfo[] = [
      { name: 'test', licenses: '(MIT OR GPL-2.0)', path: '' },
    ];
    const results = await checker.check(deps);
    expect(results[0].isAllowed).toBe(true);
  });

  it('should deny if none match allow list', async () => {
    const config: Config = { allowList: ['MIT'], denyList: [], scanPath: '.' };
    const checker = new LicenseChecker(config);
    const deps: DependencyInfo[] = [
      { name: 'test', licenses: 'GPL-2.0', path: '' },
    ];
    const results = await checker.check(deps);
    expect(results[0].isAllowed).toBe(false);
  });
});
