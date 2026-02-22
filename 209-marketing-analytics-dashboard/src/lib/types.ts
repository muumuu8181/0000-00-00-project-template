export interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'ended';
  ctr: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  roi: number;
}

export interface FunnelStep {
  name: string;
  value: number;
  dropoffRate: number;
}

export interface AttributionData {
  channel: string;
  conversions: number;
  revenue: number;
}

export interface ABTestResult {
  id: string;
  name: string;
  startDate: string;
  variantA: {
    visitors: number;
    conversions: number;
    conversionRate: number;
  };
  variantB: {
    visitors: number;
    conversions: number;
    conversionRate: number;
  };
  winner: 'A' | 'B' | 'Inconclusive';
  confidence: number;
}

export interface DailyMetric {
  date: string;
  ctr: number;
  conversions: number;
}
