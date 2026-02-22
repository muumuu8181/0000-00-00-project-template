import { Incident, IncidentUpdate } from "@prisma/client";
import { format } from "date-fns";
import { StatusBadge } from "./StatusBadge";

type IncidentWithUpdates = Incident & { updates: IncidentUpdate[] };

interface IncidentListProps {
  incidents: IncidentWithUpdates[];
  title?: string;
}

export function IncidentList({ incidents, title }: IncidentListProps) {
  if (incidents.length === 0) return null;

  return (
    <div className="space-y-6 mt-8">
      {title && <h2 className="text-xl font-bold">{title}</h2>}
      {incidents.map((incident) => (
        <div key={incident.id} className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 bg-white dark:bg-gray-950">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">{incident.title}</h3>
              <p className="text-sm text-gray-500">
                {format(new Date(incident.createdAt), "MMMM d, yyyy - h:mm a")}
              </p>
            </div>
            <StatusBadge status={incident.status} />
          </div>

          <div className="space-y-4 pl-4 border-l-2 border-gray-100 dark:border-gray-800">
            {incident.updates.map((update) => (
              <div key={update.id} className="relative">
                <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-gray-200 dark:bg-gray-700 ring-4 ring-white dark:ring-gray-950" />
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">{update.message}</p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span>{format(new Date(update.createdAt), "MMM d, h:mm a")}</span>
                  <span>•</span>
                  <span>{update.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
