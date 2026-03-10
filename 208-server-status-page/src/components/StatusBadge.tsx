import { clsx } from "clsx";
import { CheckCircle, AlertTriangle, XCircle, Wrench } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalizedStatus = status.toUpperCase();

  const config = {
    OPERATIONAL: {
      color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      icon: CheckCircle,
      label: "Operational",
    },
    DEGRADED: {
      color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      icon: AlertTriangle,
      label: "Degraded Performance",
    },
    OUTAGE: {
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      icon: XCircle,
      label: "Major Outage",
    },
    MAINTENANCE: {
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      icon: Wrench,
      label: "Maintenance",
    },
  };

  const current = config[normalizedStatus as keyof typeof config] || config.OPERATIONAL;
  const Icon = current.icon;

  return (
    <div className={clsx("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium", current.color)}>
      <Icon className="w-4 h-4" />
      <span>{current.label}</span>
    </div>
  );
}
