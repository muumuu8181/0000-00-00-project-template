'use client';

import * as React from "react";
import { SpecEditor } from "@/components/SpecEditor";
import { SpecViewer } from "@/components/SpecViewer";
import { DiffViewer } from "@/components/DiffViewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { parseSpec, OpenAPISpec } from "@/lib/parser";
import { AlertCircle } from "lucide-react";

export default function Home() {
  const [currentSpecText, setCurrentSpecText] = React.useState<string>("");
  const [prevSpecText, setPrevSpecText] = React.useState<string>("");
  const [activeTab, setActiveTab] = React.useState<string>("edit-current");

  const [currentSpec, setCurrentSpec] = React.useState<OpenAPISpec | null>(null);
  const [prevSpec, setPrevSpec] = React.useState<OpenAPISpec | null>(null);
  const [currentError, setCurrentError] = React.useState<string | null>(null);
  const [prevError, setPrevError] = React.useState<string | null>(null);

  // Parse Current Spec
  React.useEffect(() => {
    if (!currentSpecText.trim()) {
      setCurrentSpec(null);
      setCurrentError(null);
      return;
    }
    try {
      const parsed = parseSpec(currentSpecText);
      setCurrentSpec(parsed);
      setCurrentError(null);
    } catch (e: any) {
      setCurrentSpec(null);
      setCurrentError(e.message);
    }
  }, [currentSpecText]);

  // Parse Previous Spec
  React.useEffect(() => {
    if (!prevSpecText.trim()) {
      setPrevSpec(null);
      setPrevError(null);
      return;
    }
    try {
      const parsed = parseSpec(prevSpecText);
      setPrevSpec(parsed);
      setPrevError(null);
    } catch (e: any) {
      setPrevSpec(null);
      setPrevError(e.message);
    }
  }, [prevSpecText]);

  return (
    <main className="flex min-h-screen flex-col bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold">OA</div>
          <h1 className="text-xl font-bold text-gray-900">OpenAPI Preview & Diff</h1>
        </div>
        <div className="text-sm text-gray-500">
          v0.1.0
        </div>
      </header>

      <div className="flex-1 p-6 overflow-hidden flex flex-col">
        <Tabs defaultValue="edit-current" value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <div className="flex justify-center mb-4">
            <TabsList>
              <TabsTrigger value="edit-current">Edit Current</TabsTrigger>
              <TabsTrigger value="edit-prev">Edit Previous (for Diff)</TabsTrigger>
              <TabsTrigger value="preview">Preview Docs</TabsTrigger>
              <TabsTrigger value="diff">Compare / Diff</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 bg-white rounded-lg border shadow-sm overflow-hidden relative">
            <TabsContent value="edit-current" className="h-full p-6 m-0 absolute inset-0 overflow-auto">
              <SpecEditor
                label="Current API Specification"
                value={currentSpecText}
                onChange={setCurrentSpecText}
                error={currentError}
              />
            </TabsContent>

            <TabsContent value="edit-prev" className="h-full p-6 m-0 absolute inset-0 overflow-auto">
              <SpecEditor
                label="Previous API Specification (Optional)"
                placeholder="Paste the previous version of your spec here to compare..."
                value={prevSpecText}
                onChange={setPrevSpecText}
                error={prevError}
              />
            </TabsContent>

            <TabsContent value="preview" className="h-full m-0 absolute inset-0 overflow-hidden">
              <SpecViewer spec={currentSpec} error={currentError} />
            </TabsContent>

            <TabsContent value="diff" className="h-full m-0 absolute inset-0 overflow-auto">
              <DiffViewer oldSpec={prevSpec} newSpec={currentSpec} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </main>
  );
}
