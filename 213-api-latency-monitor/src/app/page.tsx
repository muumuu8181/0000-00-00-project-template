import { EndpointList } from "@/components/endpoint-list";
import { AddEndpointForm } from "@/components/add-endpoint-form";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const endpoints = store.getEndpoints();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">API Latency Monitor</h1>
        <p className="text-muted-foreground">
          Track and analyze API performance metrics.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="mb-4 text-xl font-semibold">Monitored Endpoints</h2>
          <EndpointList endpoints={endpoints} />
        </div>
        <div>
          <AddEndpointForm />
        </div>
      </div>
    </div>
  );
}
