import { getDashboardData } from "@/lib/mock-data";
import { DashboardHeader } from "@/components/DashboardHeader";
import { VelocityChart } from "@/components/charts/VelocityChart";
import { PRTurnaroundChart } from "@/components/charts/PRTurnaroundChart";
import { DeploymentFrequencyChart } from "@/components/charts/DeploymentFrequencyChart";
import { ContributionTable } from "@/components/ContributionTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <>
      <DashboardHeader />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Sprint Velocity</CardTitle>
          </CardHeader>
          <CardContent>
            <VelocityChart data={data.velocity} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>PR Review Turnaround</CardTitle>
          </CardHeader>
          <CardContent>
            <PRTurnaroundChart data={data.prMetrics} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deployment Frequency</CardTitle>
          </CardHeader>
          <CardContent>
            <DeploymentFrequencyChart data={data.deployments} />
          </CardContent>
        </Card>
      </div>

      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Individual Contributions</CardTitle>
        </CardHeader>
        <CardContent>
          <ContributionTable data={data.contributions} />
        </CardContent>
      </Card>
    </>
  );
}
