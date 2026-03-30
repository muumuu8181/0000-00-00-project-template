"use client";

import React from "react";
import Editor from "@monaco-editor/react";

interface JsonEditorProps {
  value: string;
  onChange?: (value: string | undefined) => void;
  language?: string;
  readOnly?: boolean;
  height?: string;
}

const JsonEditor: React.FC<JsonEditorProps> = ({
  value,
  onChange,
  language = "json",
  readOnly = false,
  height = "70vh",
}) => {
  return (
    <div className="border border-gray-300 rounded-md overflow-hidden">
      <Editor
        height={height}
        language={language}
        value={value}
        onChange={onChange}
        options={{
          minimap: { enabled: false },
          readOnly: readOnly,
          scrollBeyondLastLine: false,
          fontSize: 14,
          wordWrap: "on",
          formatOnPaste: true,
          automaticLayout: true,
        }}
      />
    </div>
  );
};

export default JsonEditor;
