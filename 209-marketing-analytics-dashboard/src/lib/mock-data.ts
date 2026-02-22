import { Campaign, FunnelStep, AttributionData, ABTestResult, DailyMetric } from './types';

export const dailyMetrics: DailyMetric[] = [
  { date: '2024-01-01', ctr: 2.5, conversions: 120 },
  { date: '2024-01-02', ctr: 2.6, conversions: 132 },
  { date: '2024-01-03', ctr: 2.4, conversions: 110 },
  { date: '2024-01-04', ctr: 2.8, conversions: 145 },
  { date: '2024-01-05', ctr: 3.1, conversions: 160 },
  { date: '2024-01-06', ctr: 2.9, conversions: 155 },
  { date: '2024-01-07', ctr: 3.2, conversions: 170 },
];

export const funnelData: FunnelStep[] = [
  { name: 'Impressions', value: 50000, dropoffRate: 0 },
  { name: 'Clicks', value: 2500, dropoffRate: 95 },
  { name: 'Add to Cart', value: 500, dropoffRate: 80 },
  { name: 'Checkout', value: 300, dropoffRate: 40 },
  { name: 'Purchase', value: 250, dropoffRate: 16.6 },
];

export const attributionData: AttributionData[] = [
  { channel: 'Direct', conversions: 400, revenue: 12000 },
  { channel: 'Social', conversions: 350, revenue: 9500 },
  { channel: 'Email', conversions: 300, revenue: 15000 },
  { channel: 'Paid Search', conversions: 250, revenue: 8000 },
  { channel: 'Referral', conversions: 150, revenue: 4500 },
];

export const campaigns: Campaign[] = [
  { id: '1', name: 'Summer Sale', status: 'active', ctr: 3.2, impressions: 12000, clicks: 384, conversions: 45, spend: 500, roi: 2.5 },
  { id: '2', name: 'Winter Warmup', status: 'paused', ctr: 1.8, impressions: 8000, clicks: 144, conversions: 12, spend: 300, roi: 1.1 },
  { id: '3', name: 'New Product Launch', status: 'active', ctr: 4.5, impressions: 20000, clicks: 900, conversions: 150, spend: 1000, roi: 3.8 },
  { id: '4', name: 'Re-engagement Email', status: 'ended', ctr: 10.2, impressions: 5000, clicks: 510, conversions: 80, spend: 100, roi: 12.5 },
  { id: '5', name: 'Brand Awareness', status: 'active', ctr: 0.9, impressions: 100000, clicks: 900, conversions: 20, spend: 2000, roi: 0.8 },
];

export const abTests: ABTestResult[] = [
  {
    id: '1', name: 'Button Color Test', startDate: '2024-02-01',
    variantA: { visitors: 5000, conversions: 200, conversionRate: 4.0 },
    variantB: { visitors: 5000, conversions: 240, conversionRate: 4.8 },
    winner: 'B', confidence: 96
  },
  {
    id: '2', name: 'Headline Copy', startDate: '2024-02-15',
    variantA: { visitors: 3000, conversions: 90, conversionRate: 3.0 },
    variantB: { visitors: 3000, conversions: 85, conversionRate: 2.8 },
    winner: 'Inconclusive', confidence: 45
  }
];
