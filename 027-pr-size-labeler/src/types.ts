export interface FileChange {
  filename: string;
  additions: number;
  deletions: number;
  status: string;
}

export type SizeLabel = 'XS' | 'S' | 'M' | 'L' | 'XL';

export interface LabelThresholds {
  XS: number;
  S: number;
  M: number;
  L: number;
}
