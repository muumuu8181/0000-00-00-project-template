import { Deployment } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface DeploymentStatsProps {
  data: Deployment[];
}

export default function DeploymentStats({ data }: DeploymentStatsProps) {
  const total = data.length;
  const success = data.filter((d) => d.status === "success").length;
  const failure = data.filter((d) => d.status === "failure").length;
  const rollback = data.filter((d) => d.status === "rollback").length;
  const successRate = total > 0 ? ((success / total) * 100).toFixed(1) : "0.0";
  const avgDuration =
    total > 0
      ? (data.reduce((acc, curr) => acc + curr.duration, 0) / total).toFixed(0)
      : "0";

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Deployments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{total}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{successRate}%</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Failures/Rollbacks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{failure + rollback}</div>
          <p className="text-xs text-muted-foreground">
            {failure} failures, {rollback} rollbacks
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{avgDuration}s</div>
        </CardContent>
      </Card>
    </div>
  );
}
