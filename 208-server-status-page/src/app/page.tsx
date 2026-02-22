import { getSystemStatus } from "@/lib/actions";
import { StatusBadge } from "@/components/StatusBadge";
import { UptimeGraph } from "@/components/UptimeGraph";
import { IncidentList } from "@/components/IncidentList";
import { SubscribeForm } from "@/components/SubscribeForm";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

export const revalidate = 60; // Revalidate every minute

export default async function Home() {
  const { components, activeIncidents, pastIncidents } = await getSystemStatus();

  const isSystemOperational = components.every((c) => c.status === "OPERATIONAL");
  const hasOutage = components.some((c) => c.status === "OUTAGE");
  const hasDegraded = components.some((c) => c.status === "DEGRADED");

  let OverallIcon = CheckCircle;
  let overallColor = "bg-green-600";
  let overallText = "All Systems Operational";

  if (hasOutage) {
    OverallIcon = XCircle;
    overallColor = "bg-red-600";
    overallText = "Major Outage";
  } else if (hasDegraded) {
    OverallIcon = AlertTriangle;
    overallColor = "bg-yellow-600";
    overallText = "Degraded Performance";
  }

  return (
    <div className="space-y-12">
      {/* Overall Status */}
      <div className={`${overallColor} text-white rounded-lg p-6 flex items-center gap-4 shadow-sm`}>
        <OverallIcon className="w-8 h-8" />
        <h1 className="text-2xl font-bold">{overallText}</h1>
      </div>

      {/* Components */}
      <section>
        <h2 className="text-xl font-bold mb-4">System Status</h2>
        <div className="space-y-4">
          {components.map((component) => (
            <div key={component.id} className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-gray-950">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{component.name}</span>
                  {component.description && (
                    <span className="text-sm text-gray-500 hidden sm:inline">
                      - {component.description}
                    </span>
                  )}
                </div>
                <StatusBadge status={component.status} />
              </div>
              <UptimeGraph history={component.history} />
            </div>
          ))}
        </div>
      </section>

      {/* Active Incidents */}
      {activeIncidents.length > 0 && (
        <section>
          <IncidentList incidents={activeIncidents} title="Active Incidents" />
        </section>
      )}

      {/* Past Incidents */}
      <section>
        <IncidentList incidents={pastIncidents} title="Past Incidents" />
      </section>

      <SubscribeForm />
    </div>
  );
}
