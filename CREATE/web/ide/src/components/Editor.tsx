import React, { useRef, useEffect } from 'react';
import MonacoEditor, { OnMount } from '@monaco-editor/react';

interface EditorProps {
  content: string;
  language: string;
  onChange: (value: string | undefined) => void;
  onMount?: OnMount;
}

export const Editor: React.FC<EditorProps> = ({ content, language, onChange, onMount }) => {
  return (
    <div className="flex-1 w-full h-full">
      <MonacoEditor
        height="100%"
        width="100%"
        language={language}
        value={content}
        onChange={onChange}
        theme="vs-dark"
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          wordWrap: 'on',
          automaticLayout: true,
        }}
        onMount={onMount}
      />
    </div>
  );
};
