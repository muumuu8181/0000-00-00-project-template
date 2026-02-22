import { FilterBar } from "@/components/dashboard/FilterBar";
import { KPICard } from "@/components/dashboard/KPICard";
import { ABTestTable } from "@/components/dashboard/ABTestTable";
import TrendChart from "@/components/charts/TrendChart";
import FunnelChartComponent from "@/components/charts/FunnelChart";
import { dailyMetrics, funnelData, abTests } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, CreditCard, DollarSign, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <FilterBar />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Revenue"
          value="$45,231.89"
          description="+20.1% from last month"
          icon={DollarSign}
        />
        <KPICard
          title="Conversions"
          value="+2350"
          description="+180.1% from last month"
          icon={Activity}
        />
        <KPICard
          title="Impressions"
          value="12,234"
          description="+19% from last month"
          icon={Users}
        />
        <KPICard
          title="Active Campaigns"
          value="5"
          description="+2 since last hour"
          icon={CreditCard}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Conversions & CTR Trend</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <TrendChart data={dailyMetrics} />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <FunnelChartComponent data={funnelData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        <ABTestTable tests={abTests} />
      </div>
    </div>
  );
}
