import { Config, DependencyInfo, ScanResult } from './types';
import correct from 'spdx-correct';

export class LicenseChecker {
  constructor(private config: Config) {}

  async check(dependencies: DependencyInfo[]): Promise<ScanResult[]> {
    // Dynamic import for ESM module
    const satisfiesModule = await import('spdx-satisfies');
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore: Handle ESM default export access
    const satisfies = satisfiesModule.default || satisfiesModule;

    return dependencies.map((dep) => this.checkDependency(dep, satisfies));
  }

  private checkDependency(
    dep: DependencyInfo,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    satisfies: any
  ): ScanResult {
    let licenses: string[] = [];
    if (Array.isArray(dep.licenses)) {
      licenses = dep.licenses;
    } else if (typeof dep.licenses === 'string') {
      licenses = [dep.licenses];
    }

    // Normalize licenses
    const normalizedLicenses = licenses.map((l) => correct(l) || l);

    // 1. Check Deny List
    if (this.config.denyList.length > 0) {
      for (const license of normalizedLicenses) {
        if (
          this.matchesExpression(license, this.config.denyList, satisfies)
        ) {
          return {
            dependencyInfo: dep,
            isAllowed: false,
            violationReason: `License "${license}" is in the deny list.`,
          };
        }
      }
    }

    // 2. Check Allow List
    if (this.config.allowList.length > 0) {
      let hasAllowed = false;
      for (const license of normalizedLicenses) {
        if (
          this.matchesExpression(license, this.config.allowList, satisfies)
        ) {
          hasAllowed = true;
          break;
        }
      }

      if (!hasAllowed) {
        return {
          dependencyInfo: dep,
          isAllowed: false,
          violationReason: `License "${normalizedLicenses.join(', ')}" is not in the allow list.`,
        };
      }
    }

    return {
      dependencyInfo: dep,
      isAllowed: true,
    };
  }

  private matchesExpression(
    license: string,
    list: string[],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    satisfies: any
  ): boolean {
    if (list.length === 0) return false;

    // Normalize list items
    const normalizedList = list.map((l) => correct(l) || l);

    // First try exact string match
    if (normalizedList.includes(license)) return true;

    // Try SPDX satisfaction
    const expression = normalizedList.map((l) => `(${l})`).join(' OR ');

    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore: spdx-satisfies types expect array, but runtime needs string
      return satisfies(license, expression);
    } catch {
      // If parsing fails (invalid SPDX), fallback to simple string check
      return normalizedList.some((item) => item === license);
    }
  }
}
