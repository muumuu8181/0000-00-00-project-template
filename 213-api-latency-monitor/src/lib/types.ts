export interface Endpoint {
  id: string;
  name: string;
  url: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  thresholds: {
    p50: number;
    p95: number;
    p99: number;
  };
  createdAt: string;
}

export interface LatencyMetric {
  timestamp: string;
  p50: number;
  p95: number;
  p99: number;
}

export interface Alert {
  id: string;
  endpointId: string;
  message: string;
  severity: "warning" | "critical";
  timestamp: string;
}
