export interface Asset {
  name: string;
  size: number;
}

export interface BundleStats {
  assets: Asset[];
}

export interface ComparisonResult {
  assetName: string;
  baseSize: number;
  currentSize: number;
  diff: number;
  diffPercentage: number;
  isNew: boolean;
  isDeleted: boolean;
}

export interface ReportConfig {
  thresholdBytes?: number;
  thresholdPercentage?: number;
}
