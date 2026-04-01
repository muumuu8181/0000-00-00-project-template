"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LabelList,
} from "recharts";
import { GeoData } from "@/lib/mock-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface GeoDistributionProps {
  data: GeoData[];
}

export function GeoDistribution({ data }: GeoDistributionProps) {
  // Sort data desc
  const sortedData = [...data].sort((a, b) => b.users - a.users);

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Geographic Distribution</CardTitle>
        <CardDescription>
          Top countries by user count.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sortedData}
              layout="vertical"
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis
                dataKey="country"
                type="category"
                width={100}
                tickLine={false}
                axisLine={false}
                fontSize={12}
                stroke="#888888"
              />
              <Tooltip
                cursor={{ fill: "transparent" }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col">
                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                              Country
                            </span>
                            <span className="font-bold text-muted-foreground">
                              {payload[0].payload.country}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                              Users
                            </span>
                            <span className="font-bold text-muted-foreground">
                              {payload[0].value}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="users"
                fill="currentColor"
                radius={[0, 4, 4, 0]}
                className="fill-primary"
              >
                <LabelList
                    dataKey="users"
                    position="right"
                    offset={8}
                    className="fill-foreground"
                    fontSize={12}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
