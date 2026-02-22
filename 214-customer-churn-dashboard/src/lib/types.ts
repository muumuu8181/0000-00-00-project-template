export interface Cohort {
  date: string;
  initialSize: number;
  retention: number[]; // Percentage of users retained at month 1, 2, 3...
}

export interface ChurnRiskData {
  riskScore: number; // 0-100
  customerCount: number;
}

export interface RevenueImpact {
  month: string;
  revenueLost: number;
  revenueSaved: number;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'Active' | 'Completed' | 'Planned';
  targetedUsers: number;
  successRate: number; // Percentage
  revenueRecovered: number;
}

export interface ChurnSummary {
  totalCustomers: number;
  churnRate: number;
  revenueAtRisk: number;
}
