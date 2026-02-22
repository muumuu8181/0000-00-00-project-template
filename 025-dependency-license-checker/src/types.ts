export interface DependencyInfo {
  name: string;
  version?: string;
  licenses: string | string[];
  path: string;
  licenseFile?: string;
  repository?: string;
  publisher?: string;
  email?: string;
  url?: string;
}

export interface ScanResult {
  dependencyInfo: DependencyInfo;
  isAllowed: boolean;
  violationReason?: string;
}

export interface Config {
  allowList: string[];
  denyList: string[];
  scanPath: string;
  jsonOutput?: string;
  markdownOutput?: string;
  failOnViolation?: boolean;
}
