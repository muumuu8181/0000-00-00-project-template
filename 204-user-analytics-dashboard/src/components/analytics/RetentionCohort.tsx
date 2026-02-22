"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CohortData } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface RetentionCohortProps {
  data: CohortData[];
}

export function RetentionCohort({ data }: RetentionCohortProps) {
  if (!data || data.length === 0) {
      return (
          <Card className="col-span-1 md:col-span-2">
              <CardHeader>
                  <CardTitle>Retention Cohorts</CardTitle>
                  <CardDescription>No data available.</CardDescription>
              </CardHeader>
          </Card>
      );
  }

  // Determine max number of weeks to display headers
  const maxWeeks = Math.max(...data.map((d) => d.retention.length));

  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader>
        <CardTitle>Retention Cohorts</CardTitle>
        <CardDescription>
          User retention over weeks by acquisition date.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">Cohort</th>
                <th className="px-4 py-3 font-medium">Users</th>
                {Array.from({ length: maxWeeks }).map((_, i) => (
                  <th key={i} className="px-4 py-3 font-medium text-center">
                    Week {i}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 font-medium">{row.cohort}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.size}</td>
                  {Array.from({ length: maxWeeks }).map((_, j) => {
                    const value = row.retention[j];
                    if (value === undefined) {
                      return <td key={j} className="px-4 py-3 bg-muted/20"></td>;
                    }

                    // Simple heatmap logic: higher value -> darker/more opaque primary color
                    // value is 0-100.
                    // We can use opacity on a primary bg.
                    const opacity = Math.max(0.1, value / 100);

                    return (
                      <td key={j} className="px-2 py-2 text-center">
                        <div
                          className="w-full h-8 flex items-center justify-center rounded text-xs font-semibold"
                          style={{
                            backgroundColor: `hsl(var(--primary) / ${opacity})`,
                            color: value > 50 ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))'
                          }}
                        >
                          {value}%
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
