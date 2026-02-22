import { ComponentHistory } from "@prisma/client";
import { format, subDays, isSameDay } from "date-fns";
import { clsx } from "clsx";

interface UptimeGraphProps {
  history: ComponentHistory[];
}

export function UptimeGraph({ history }: UptimeGraphProps) {
  const days = 90;
  const today = new Date();

  // Prepare an array of 90 days
  const data = Array.from({ length: days }).map((_, i) => {
    const date = subDays(today, days - 1 - i);
    const entry = history.find((h) => isSameDay(new Date(h.date), date));
    return {
      date,
      status: entry?.status || "OPERATIONAL", // Default to operational if missing
    };
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPERATIONAL":
        return "bg-green-500 hover:bg-green-600";
      case "DEGRADED":
        return "bg-yellow-500 hover:bg-yellow-600";
      case "OUTAGE":
        return "bg-red-500 hover:bg-red-600";
      case "MAINTENANCE":
        return "bg-blue-500 hover:bg-blue-600";
      default:
        return "bg-gray-200 dark:bg-gray-700";
    }
  };

  return (
    <div className="mt-4">
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>90 days ago</span>
        <span>Today</span>
      </div>
      <div className="flex gap-[2px] h-8 w-full">
        {data.map((day, i) => (
          <div
            key={i}
            className={clsx(
              "flex-1 rounded-sm transition-colors",
              getStatusColor(day.status)
            )}
            title={`${format(day.date, "MMM d, yyyy")}: ${day.status}`}
          />
        ))}
      </div>
    </div>
  );
}
