"use client";

import { useState } from "react";
import JsonEditor from "@/components/editor/JsonEditor";
import DiffEditor from "@/components/editor/DiffEditor";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { formatJson, validateJson } from "@/lib/utils";
import { AlignJustify, FileDiff, CheckCircle, AlertCircle } from "lucide-react";

export default function Home() {
  const [mode, setMode] = useState<"format" | "validate" | "diff">("format");
  const [jsonInput, setJsonInput] = useState<string>("");
  const [schemaInput, setSchemaInput] = useState<string>("");
  const [diffInput, setDiffInput] = useState<string>("");
  const [indent, setIndent] = useState<number>(2);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    errors?: string[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFormat = () => {
    try {
      const formatted = formatJson(jsonInput, indent);
      setJsonInput(formatted);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleMinify = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed));
      setError(null);
    } catch (e: any) {
      setError("Invalid JSON");
    }
  };

  const handleValidate = () => {
    if (!jsonInput) {
        setError("Please enter JSON to validate");
        return;
    }
    // If no schema provided, just check syntax
    if (!schemaInput.trim()) {
        try {
            JSON.parse(jsonInput);
            setValidationResult({ valid: true });
            setError(null);
        } catch (e: any) {
             setValidationResult({ valid: false, errors: [e.message] });
        }
        return;
    }

    const result = validateJson(jsonInput, schemaInput);
    setValidationResult(result);
    setError(null);
  };

  return (
    <main className="flex min-h-screen flex-col p-4 gap-4">
      <header className="flex items-center justify-between border-b pb-4" data-testid="header">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          JSON Tools
        </h1>
        <div className="flex gap-2">
          <Button
            variant={mode === "format" ? "primary" : "ghost"}
            onClick={() => { setMode("format"); setError(null); setValidationResult(null); }}
          >
            <AlignJustify className="w-4 h-4 mr-2" /> Format
          </Button>
          <Button
            variant={mode === "validate" ? "primary" : "ghost"}
            onClick={() => { setMode("validate"); setError(null); setValidationResult(null); }}
          >
            <CheckCircle className="w-4 h-4 mr-2" /> Validate
          </Button>
          <Button
            variant={mode === "diff" ? "primary" : "ghost"}
            onClick={() => { setMode("diff"); setError(null); setValidationResult(null); }}
          >
            <FileDiff className="w-4 h-4 mr-2" /> Diff
          </Button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-4 items-center bg-white p-2 rounded-md shadow-sm border" data-testid="toolbar">
        {mode === "format" && (
          <>
            <Button onClick={handleFormat} size="sm">Format</Button>
            <Button onClick={handleMinify} variant="secondary" size="sm">Minify</Button>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-gray-600">Indent:</span>
              <Select
                value={indent}
                onChange={(e) => setIndent(Number(e.target.value))}
                className="w-20 h-8"
              >
                <option value={2}>2</option>
                <option value={4}>4</option>
                <option value={8}>8</option>
              </Select>
            </div>
          </>
        )}
        {mode === "validate" && (
          <>
             <Button onClick={handleValidate} size="sm">Validate</Button>
          </>
        )}
        {mode === "diff" && (
          <span className="text-sm text-gray-500">
            Enter original and modified JSON to see differences below.
          </span>
        )}
      </div>

      {/* Error / Status Display */}
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md border border-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
        </div>
      )}

      {validationResult && (
        <div className={`p-3 rounded-md border flex flex-col gap-1 ${validationResult.valid ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"}`}>
            <div className="flex items-center gap-2 font-medium">
                {validationResult.valid ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {validationResult.valid ? "Valid JSON" : "Invalid JSON"}
            </div>
            {validationResult.errors && (
                <ul className="list-disc list-inside text-sm pl-5">
                    {validationResult.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                    ))}
                </ul>
            )}
        </div>
      )}

      {/* Editors */}
      <div className="flex-1 min-h-0">
        {mode === "format" && (
          <JsonEditor
            value={jsonInput}
            onChange={(val) => setJsonInput(val || "")}
          />
        )}

        {mode === "validate" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            <div className="flex flex-col gap-2 h-full">
                <label className="font-semibold text-sm">JSON</label>
                <JsonEditor
                    value={jsonInput}
                    onChange={(val) => setJsonInput(val || "")}
                />
            </div>
            <div className="flex flex-col gap-2 h-full">
                <label className="font-semibold text-sm">JSON Schema (Optional)</label>
                <JsonEditor
                    value={schemaInput}
                    onChange={(val) => setSchemaInput(val || "")}
                />
            </div>
          </div>
        )}

        {mode === "diff" && (
            <div className="flex flex-col gap-4 h-full">
                <div className="grid grid-cols-2 gap-4 h-[30%]">
                     <div className="flex flex-col gap-2 h-full">
                        <label className="font-semibold text-sm">Original</label>
                        <JsonEditor
                            height="100%"
                            value={jsonInput}
                            onChange={(val) => setJsonInput(val || "")}
                        />
                     </div>
                     <div className="flex flex-col gap-2 h-full">
                        <label className="font-semibold text-sm">Modified</label>
                         <JsonEditor
                            height="100%"
                            value={diffInput}
                            onChange={(val) => setDiffInput(val || "")}
                        />
                     </div>
                </div>
                <div className="flex-1 flex flex-col gap-2 min-h-[400px]">
                     <label className="font-semibold text-sm">Diff Result</label>
                     <DiffEditor
                        original={jsonInput}
                        modified={diffInput}
                    />
                </div>
            </div>
        )}
      </div>
    </main>
  );
}
