import { Endpoint, LatencyMetric } from "./types";

const initialEndpoints: Endpoint[] = [
  {
    id: "1",
    name: "User Service",
    url: "https://api.example.com/users",
    method: "GET",
    thresholds: { p50: 100, p95: 200, p99: 500 },
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Payment Gateway",
    url: "https://api.example.com/payments",
    method: "POST",
    thresholds: { p50: 200, p95: 400, p99: 800 },
    createdAt: new Date().toISOString(),
  },
];

class Store {
  private endpoints: Endpoint[];
  private metrics: Record<string, LatencyMetric[]> = {};

  constructor() {
    this.endpoints = [...initialEndpoints];
    this.endpoints.forEach((ep) => {
      this.metrics[ep.id] = this.generateMockMetrics();
    });
  }

  private generateMockMetrics(): LatencyMetric[] {
    const data: LatencyMetric[] = [];
    const now = Date.now();
    for (let i = 0; i < 24; i++) {
      const timestamp = new Date(now - (23 - i) * 60 * 60 * 1000).toISOString();
      data.push({
        timestamp,
        p50: Math.floor(Math.random() * 50) + 50,
        p95: Math.floor(Math.random() * 100) + 150,
        p99: Math.floor(Math.random() * 200) + 300,
      });
    }
    return data;
  }

  getEndpoints(): Endpoint[] {
    return this.endpoints;
  }

  getEndpoint(id: string): Endpoint | undefined {
    return this.endpoints.find((ep) => ep.id === id);
  }

  addEndpoint(endpoint: Omit<Endpoint, "id" | "createdAt">): Endpoint {
    const newEndpoint: Endpoint = {
      ...endpoint,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date().toISOString(),
    };
    this.endpoints.push(newEndpoint);
    this.metrics[newEndpoint.id] = this.generateMockMetrics();
    return newEndpoint;
  }

  deleteEndpoint(id: string): void {
    this.endpoints = this.endpoints.filter((ep) => ep.id !== id);
    delete this.metrics[id];
  }

  getMetrics(endpointId: string): LatencyMetric[] {
    return this.metrics[endpointId] || [];
  }
}

const globalStore = global as unknown as { store: Store };
const store = globalStore.store || new Store();
if (process.env.NODE_ENV !== "production") globalStore.store = store;

export { store };
