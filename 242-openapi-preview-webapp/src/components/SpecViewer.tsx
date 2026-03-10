'use client';

import * as React from "react";
import { RedocStandalone } from "redoc";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert";
import { OpenAPISpec } from "@/lib/parser";

interface SpecViewerProps {
  spec: OpenAPISpec | null;
  error?: string | null;
}

export function SpecViewer({ spec, error }: SpecViewerProps) {
  if (error) {
    return (
      <div className="p-4">
        <Alert variant="destructive">
          <AlertTitle>Error Rendering Documentation</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!spec) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-gray-500">
        <p>No valid OpenAPI specification to display.</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-auto bg-white" id="redoc-container">
      <RedocStandalone
        spec={spec}
        options={{
          nativeScrollbars: true,
          theme: { colors: { primary: { main: "#3b82f6" } } },
        }}
      />
    </div>
  );
}
