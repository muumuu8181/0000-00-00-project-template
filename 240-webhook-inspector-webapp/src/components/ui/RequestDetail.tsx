'use client';

import { useState } from 'react';
import type { Request } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CopyButton } from './CopyButton';
import { ReplayButton } from './ReplayButton';

interface RequestDetailProps {
  request: Request | null;
}

export function RequestDetail({ request }: RequestDetailProps) {
  const [activeTab, setActiveTab] = useState<'headers' | 'body' | 'query'>('body');

  if (!request) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground p-8">
        Select a request to view details
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'headers':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold mb-2">Headers</h3>
            <div className="bg-slate-50 border rounded-md p-4 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {Object.entries(request.headers || {}).map(([key, value]) => (
                <div key={key} className="flex flex-col sm:flex-row border-b py-1 last:border-0 border-slate-200">
                  <span className="font-semibold text-slate-600 sm:w-1/3 truncate mr-2" title={key}>{key}:</span>
                  <span className="break-all text-slate-800">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'query':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold mb-2">Query Parameters</h3>
            {Object.keys(request.query_params || {}).length === 0 ? (
              <p className="text-sm text-muted-foreground">No query parameters.</p>
            ) : (
              <div className="bg-slate-50 border rounded-md p-4 text-xs font-mono overflow-x-auto">
                {Object.entries(request.query_params || {}).map(([key, value]) => (
                  <div key={key} className="flex flex-col sm:flex-row border-b py-1 last:border-0 border-slate-200">
                    <span className="font-semibold text-slate-600 sm:w-1/3 truncate mr-2" title={key}>{key}:</span>
                    <span className="break-all text-slate-800">{String(value)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'body': {
        let formattedBody = request.body || '';
        let isJson = false;
        try {
          if (request.body) {
            const parsed = JSON.parse(request.body);
            formattedBody = JSON.stringify(parsed, null, 2);
            isJson = true;
          }
        } catch {
          // not json
        }

        return (
          <div className="space-y-4 h-full flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-semibold">Body {isJson ? '(JSON)' : '(Raw)'}</h3>
              {request.body && <CopyButton text={formattedBody} />}
            </div>
            {request.body ? (
              <pre className="bg-slate-50 border rounded-md p-4 text-xs font-mono overflow-auto max-h-[500px] whitespace-pre-wrap break-all text-slate-800">
                {formattedBody}
              </pre>
            ) : (
              <p className="text-sm text-muted-foreground">No body content.</p>
            )}
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      <div className="border-b px-6 py-4 flex justify-between items-start bg-gray-50/50 sticky top-0 z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={cn(
              "px-2 py-0.5 rounded text-xs font-bold uppercase border",
              request.method === 'GET' ? 'bg-green-100 text-green-700 border-green-200' :
              request.method === 'POST' ? 'bg-blue-100 text-blue-700 border-blue-200' :
              request.method === 'PUT' ? 'bg-orange-100 text-orange-700 border-orange-200' :
              request.method === 'DELETE' ? 'bg-red-100 text-red-700 border-red-200' :
              'bg-gray-100 text-gray-700 border-gray-200'
            )}>
              {request.method}
            </span>
            <span className="font-mono text-sm text-muted-foreground">
              {new Date(request.timestamp).toLocaleString()}
            </span>
          </div>
          <div className="text-xs text-muted-foreground break-all font-mono mt-1">
            ID: {request.id}
          </div>
        </div>
        <div className="flex gap-2">
           <ReplayButton requestId={request.id} />
        </div>
      </div>

      <div className="flex border-b px-6 sticky top-[76px] bg-white z-10">
        {(['body', 'headers', 'query'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize focus:outline-none",
              activeTab === tab
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {renderContent()}
      </div>
    </div>
  );
}
