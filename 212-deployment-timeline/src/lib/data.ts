export interface Deployment {
  id: string;
  service: string;
  environment: "production" | "staging" | "qa";
  version: string;
  status: "success" | "failure" | "rollback";
  duration: number; // in seconds
  timestamp: string; // ISO string
  author: string;
}

export const deployments: Deployment[] = [
  {
    id: "dep-001",
    service: "api-gateway",
    environment: "production",
    version: "v1.0.0",
    status: "success",
    duration: 120,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    author: "alice",
  },
  {
    id: "dep-002",
    service: "auth-service",
    environment: "production",
    version: "v1.2.0",
    status: "success",
    duration: 90,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    author: "bob",
  },
  {
    id: "dep-003",
    service: "api-gateway",
    environment: "production",
    version: "v1.0.1",
    status: "failure",
    duration: 45,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    author: "charlie",
  },
  {
    id: "dep-004",
    service: "api-gateway",
    environment: "production",
    version: "v1.0.0", // Rollback
    status: "rollback",
    duration: 60,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3 + 1000 * 60 * 10).toISOString(),
    author: "system",
  },
  {
    id: "dep-005",
    service: "payment-service",
    environment: "staging",
    version: "v2.0.0-beta",
    status: "success",
    duration: 200,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    author: "dave",
  },
  {
    id: "dep-006",
    service: "frontend-app",
    environment: "production",
    version: "v3.5.0",
    status: "success",
    duration: 300,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    author: "eve",
  },
  {
    id: "dep-007",
    service: "api-gateway",
    environment: "production",
    version: "v1.1.0",
    status: "success",
    duration: 110,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    author: "alice",
  },
  {
    id: "dep-008",
    service: "frontend-app",
    environment: "staging",
    version: "v3.6.0-rc1",
    status: "failure",
    duration: 150,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
    author: "frank",
  },
];
