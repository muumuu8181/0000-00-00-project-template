import { formatCurrency, formatKWh } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface CostEstimatorProps {
  usage: number; // Total kWh
  cost: number;  // Total cost
}

export function CostEstimator({ usage, cost }: CostEstimatorProps) {
  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-950 dark:to-emerald-900 border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <CardTitle className="text-emerald-800 dark:text-emerald-100">Estimated Cost</CardTitle>
        <CardDescription className="text-emerald-600 dark:text-emerald-300">Based on current usage</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          <div className="text-4xl font-bold text-emerald-700 dark:text-emerald-200">
            {formatCurrency(cost)}
          </div>
          <div className="text-sm text-emerald-600 dark:text-emerald-400">
            Total Usage: {formatKWh(usage)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
