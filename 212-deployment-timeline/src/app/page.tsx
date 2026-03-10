"use client";

import { useState } from "react";
import DeploymentChart from "@/components/DeploymentChart";
import DurationChart from "@/components/DurationChart";
import ServiceFrequencyChart from "@/components/ServiceFrequencyChart";
import DeploymentStats from "@/components/DeploymentStats";
import { deployments } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [filter, setFilter] = useState<"all" | "production" | "staging">("all");

  const filteredData = deployments.filter((d) => {
    if (filter === "all") return true;
    return d.environment === filter;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Deployment Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of deployment activities across environments.
          </p>
        </div>

        <div className="flex space-x-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
          >
            All Environments
          </Button>
          <Button
            variant={filter === "production" ? "default" : "outline"}
            onClick={() => setFilter("production")}
          >
            Production
          </Button>
          <Button
            variant={filter === "staging" ? "default" : "outline"}
            onClick={() => setFilter("staging")}
          >
            Staging
          </Button>
        </div>

        <DeploymentStats data={filteredData} />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="col-span-4 space-y-4">
            <DeploymentChart data={filteredData} />
            <DurationChart data={filteredData} />
            <ServiceFrequencyChart data={filteredData} />
          </div>
          <Card className="col-span-3 h-fit">
            <CardHeader>
              <CardTitle>Recent Deployments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {filteredData
                  .sort(
                    (a, b) =>
                      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
                  )
                  .slice(0, 5)
                  .map((deployment) => (
                    <div
                      key={deployment.id}
                      className="flex items-center justify-between"
                    >
                      <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {deployment.service} ({deployment.version})
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(deployment.timestamp).toLocaleDateString()}{" "}
                        {new Date(deployment.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="font-medium">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          deployment.status === "success"
                            ? "bg-green-100 text-green-800"
                            : deployment.status === "failure"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {deployment.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
