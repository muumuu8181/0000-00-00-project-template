
export interface SizeResult {
  size: number; // in bytes
  gzip: number; // in bytes
  dependencySizes?: { name: string; approximateSize: number }[];
}

export interface ApiService {
  getPackageSize(name: string, version?: string): Promise<SizeResult>;
}
