import { Alert } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

interface PeakAlertsProps {
  alerts: Alert[];
}

export function PeakAlerts({ alerts }: PeakAlertsProps) {
  const getIcon = (severity: Alert['severity']) => {
    switch (severity) {
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'medium':
        return <ShieldAlert className="h-5 w-5 text-yellow-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getVariant = (severity: Alert['severity']) => {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      default:
        return 'default';
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Peak Alerts</CardTitle>
        <CardDescription>Recent system notifications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {alerts.length === 0 ? (
          <p className="text-muted-foreground text-sm">No alerts at this time.</p>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="flex items-start gap-4 p-3 rounded-lg border bg-muted/50">
              {getIcon(alert.severity)}
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm">{alert.message}</p>
                  <Badge variant={getVariant(alert.severity)}>{alert.severity}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(alert.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
