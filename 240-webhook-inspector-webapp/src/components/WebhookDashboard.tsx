'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Request } from '@/lib/types';
import { RequestList } from '@/components/ui/RequestList';
import { RequestDetail } from '@/components/ui/RequestDetail';
import { CopyButton } from '@/components/ui/CopyButton';
import { Loader2, Download } from 'lucide-react';

interface WebhookDashboardProps {
  id: string;
}

export default function WebhookDashboard({ id }: WebhookDashboardProps) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [webhookUrl, setWebhookUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setWebhookUrl(`${window.location.origin}/api/ingest/${id}`);
    }
  }, [id]);

  const fetchWebhookData = useCallback(async () => {
    try {
      const res = await fetch(`/api/webhooks/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError('Webhook not found');
        } else {
          setError('Failed to fetch webhook data');
        }
        return;
      }
      const data = await res.json();
      setRequests(data.requests || []);
    } catch (err) {
      console.error(err);
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchWebhookData();
    const interval = setInterval(fetchWebhookData, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, [fetchWebhookData]);

  // Auto-select the first request if none selected and requests exist
  useEffect(() => {
    if (!selectedRequestId && requests.length > 0) {
        // Optional: verify if we want auto-selection behavior.
        // For now, let's keep it manual unless user just landed.
        // Actually, users prefer to see something.
        setSelectedRequestId(requests[0].id);
    }
  }, [requests, selectedRequestId]);


  const selectedRequest = requests.find((r) => r.id === selectedRequestId) || null;

  const handleExport = () => {
    const jsonString = JSON.stringify(requests, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webhook-${id}-logs.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && requests.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen text-red-500 bg-slate-50">
        {error}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      {/* Header */}
      <header className="bg-white border-b px-6 py-3 flex items-center justify-between shadow-sm z-20 h-16">
        <div className="flex items-center gap-4 overflow-hidden">
          <h1 className="text-xl font-bold text-slate-800 hidden sm:block">Webhook Inspector</h1>
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-md border overflow-hidden">
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wide whitespace-nowrap">Webhook URL:</span>
            <div className="text-sm font-mono text-slate-700 truncate max-w-[200px] sm:max-w-md" title={webhookUrl}>
                {webhookUrl}
            </div>
            <CopyButton text={webhookUrl} className="h-6 w-6 ml-1 hover:bg-slate-200 shrink-0" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors border px-3 py-1.5 rounded-md hover:bg-slate-50"
            title="Export Logs as JSON"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export Logs</span>
          </button>
          <div className="text-xs text-slate-400 hidden sm:block">
            Auto-refreshing every 3s
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 border-r bg-white flex flex-col z-10 shadow-inner">
          <div className="p-3 border-b bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider sticky top-0 flex justify-between items-center h-10">
            <span>Requests</span>
            <span className="bg-slate-200 text-slate-600 px-1.5 rounded-full text-[10px]">{requests.length}</span>
          </div>
          <RequestList
            requests={requests}
            selectedId={selectedRequestId}
            onSelect={setSelectedRequestId}
          />
        </aside>

        {/* Detail View */}
        <main className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col h-full">
          <RequestDetail request={selectedRequest} />
        </main>
      </div>
    </div>
  );
}
