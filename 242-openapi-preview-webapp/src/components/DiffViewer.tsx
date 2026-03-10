import * as React from "react";
import { compareSpecs, isBreakingChange, SpecChange } from "@/lib/diff";
import { OpenAPISpec } from "@/lib/parser";
import { AlertTriangle, Plus, Minus, Edit2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ScrollArea } from "@/components/ui/ScrollArea";

interface DiffViewerProps {
  oldSpec: OpenAPISpec | null;
  newSpec: OpenAPISpec | null;
}

export function DiffViewer({ oldSpec, newSpec }: DiffViewerProps) {
  const [changes, setChanges] = React.useState<SpecChange[]>([]);

  React.useEffect(() => {
    if (oldSpec && newSpec) {
      setChanges(compareSpecs(oldSpec, newSpec));
    } else {
      setChanges([]);
    }
  }, [oldSpec, newSpec]);

  if (!oldSpec || !newSpec) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-gray-500">
        <p>Please provide both &quot;Current&quot; and &quot;Previous&quot; specifications to view differences.</p>
      </div>
    );
  }

  if (changes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-gray-500">
        <p>No differences found between the specifications.</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold mb-4">Comparison Results</h2>
      <div className="space-y-2">
        {changes.map((change, index) => {
          const isBreaking = isBreakingChange(change);
          const pathString = change.path.join(" > ");

          return (
            <Card key={index} className={`border-l-4 ${isBreaking ? "border-l-red-600" : "border-l-gray-300"}`}>
              <CardContent className="p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 font-mono text-sm break-all">
                    {change.type === "CREATE" && <Plus className="h-4 w-4 text-green-600" />}
                    {change.type === "REMOVE" && <Minus className="h-4 w-4 text-red-600" />}
                    {change.type === "CHANGE" && <Edit2 className="h-4 w-4 text-yellow-600" />}
                    <span className="font-semibold">{pathString}</span>
                  </div>
                  {isBreaking && (
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> Breaking
                    </Badge>
                  )}
                </div>

                <div className="text-sm text-gray-600 pl-6">
                  {change.type === "CHANGE" && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-red-100 text-red-800 px-1 rounded line-through">
                        {JSON.stringify(change.oldValue)}
                      </span>
                      <ArrowRight className="h-3 w-3" />
                      <span className="bg-green-100 text-green-800 px-1 rounded">
                        {JSON.stringify(change.value)}
                      </span>
                    </div>
                  )}
                  {change.type === "CREATE" && (
                     <div className="text-green-700">Added value: {JSON.stringify(change.value)}</div>
                  )}
                  {change.type === "REMOVE" && (
                     <div className="text-red-700">Removed value: {JSON.stringify(change.oldValue)}</div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
