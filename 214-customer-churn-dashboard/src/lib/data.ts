import { Cohort, ChurnRiskData, RevenueImpact, Campaign, ChurnSummary } from './types';

export const getChurnSummary = (): ChurnSummary => ({
  totalCustomers: 1250,
  churnRate: 5.2,
  revenueAtRisk: 15400,
});

export const getCohorts = (): Cohort[] => [
  { date: 'Jan 2024', initialSize: 100, retention: [100, 95, 90, 85, 80] },
  { date: 'Feb 2024', initialSize: 120, retention: [100, 94, 88, 82] },
  { date: 'Mar 2024', initialSize: 110, retention: [100, 96, 91] },
  { date: 'Apr 2024', initialSize: 130, retention: [100, 93] },
  { date: 'May 2024', initialSize: 140, retention: [100] },
];

export const getChurnRiskDistribution = (): ChurnRiskData[] => [
  { riskScore: 10, customerCount: 50 },
  { riskScore: 20, customerCount: 40 },
  { riskScore: 30, customerCount: 60 },
  { riskScore: 40, customerCount: 80 },
  { riskScore: 50, customerCount: 100 },
  { riskScore: 60, customerCount: 120 },
  { riskScore: 70, customerCount: 90 },
  { riskScore: 80, customerCount: 60 },
  { riskScore: 90, customerCount: 30 },
  { riskScore: 100, customerCount: 10 },
];

export const getRevenueImpact = (): RevenueImpact[] => [
  { month: 'Jan', revenueLost: 2000, revenueSaved: 5000 },
  { month: 'Feb', revenueLost: 2500, revenueSaved: 4800 },
  { month: 'Mar', revenueLost: 1800, revenueSaved: 5200 },
  { month: 'Apr', revenueLost: 2200, revenueSaved: 4900 },
  { month: 'May', revenueLost: 3000, revenueSaved: 4500 },
];

export const getWinBackCampaigns = (): Campaign[] => [
  { id: '1', name: 'Discount Offer', status: 'Active', targetedUsers: 500, successRate: 15, revenueRecovered: 12000 },
  { id: '2', name: 'Feature Highlight', status: 'Completed', targetedUsers: 300, successRate: 8, revenueRecovered: 4500 },
  { id: '3', name: 'Personal Outreach', status: 'Planned', targetedUsers: 100, successRate: 0, revenueRecovered: 0 },
];
