export interface SprintVelocity {
  sprint: string;
  velocity: number;
  commitment: number;
}

export interface PRMetric {
  date: string;
  averageTurnaroundTime: number; // in hours
}

export interface DeploymentFrequency {
  week: string;
  count: number;
}

export interface Contribution {
  author: string;
  commits: number;
  prsReviewed: number;
  prsOpened: number;
}

export interface DashboardData {
  velocity: SprintVelocity[];
  prMetrics: PRMetric[];
  deployments: DeploymentFrequency[];
  contributions: Contribution[];
}
