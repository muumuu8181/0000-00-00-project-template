import { store } from "@/lib/store";
import { LatencyChart } from "@/components/latency-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EndpointDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const endpoint = store.getEndpoint(id);

  if (!endpoint) {
    notFound();
  }

  const metrics = store.getMetrics(id);
  const latestMetric = metrics[metrics.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{endpoint.name}</h1>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="font-mono text-sm">{endpoint.method}</span>
            <span>{endpoint.url}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current p50</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{latestMetric?.p50 || "-"} ms</div>
            <p className="text-xs text-muted-foreground">
              Threshold: {endpoint.thresholds.p50} ms
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current p95</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{latestMetric?.p95 || "-"} ms</div>
            <p className="text-xs text-muted-foreground">
              Threshold: {endpoint.thresholds.p95} ms
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current p99</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{latestMetric?.p99 || "-"} ms</div>
            <p className="text-xs text-muted-foreground">
              Threshold: {endpoint.thresholds.p99} ms
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Latency History (24h)</CardTitle>
        </CardHeader>
        <CardContent>
          <LatencyChart data={metrics} />
        </CardContent>
      </Card>
    </div>
  );
}
