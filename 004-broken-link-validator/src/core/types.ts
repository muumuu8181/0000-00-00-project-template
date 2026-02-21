export interface LinkStatus {
  url: string;
  statusCode: number;
  ok: boolean;
  statusText?: string;
  error?: string;
  redirected?: boolean;
}

export interface LinkReport {
  url: string;
  elementHtml?: string;
  status: LinkStatus | null;
  suggestion?: string;
  count?: number; // How many times this link appears on the page
}

export type CheckStatus = 'pending' | 'checking' | 'completed' | 'failed';

export interface ScanResult {
  totalLinks: number;
  brokenLinks: number;
  reports: LinkReport[];
}
