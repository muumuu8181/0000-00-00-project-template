"use client";

import React from "react";
import { DiffEditor as MonacoDiffEditor } from "@monaco-editor/react";

interface DiffEditorProps {
  original: string;
  modified: string;
  language?: string;
  height?: string;
}

const DiffEditor: React.FC<DiffEditorProps> = ({
  original,
  modified,
  language = "json",
  height = "70vh",
}) => {
  return (
    <div className="border border-gray-300 rounded-md overflow-hidden">
      <MonacoDiffEditor
        height={height}
        language={language}
        original={original}
        modified={modified}
        options={{
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          fontSize: 14,
          wordWrap: "on",
          readOnly: true,
          renderSideBySide: true,
          automaticLayout: true,
        }}
      />
    </div>
  );
};

export default DiffEditor;
