'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const createWebhook = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/webhooks', {
        method: 'POST',
      });
      const data = await res.json();
      if (data.id) {
        router.push(`/webhook/${data.id}`);
      }
    } catch (error) {
      console.error('Failed to create webhook', error);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="max-w-md w-full text-center space-y-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Webhook Inspector
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Generate unique URLs to inspect, debug, and replay webhook requests instantly.
          </p>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <button
            onClick={createWebhook}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Plus className="h-6 w-6" />
            )}
            Create New Webhook
          </button>
          <p className="mt-4 text-sm text-slate-500">
            No sign-up required. URLs are generated instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 text-left text-sm text-slate-600">
          <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-slate-200">
            <div className="bg-blue-100 p-2 rounded-full text-blue-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
            </div>
            <div>
              <strong className="block text-slate-900">Real-time Inspection</strong>
              See headers, body, and query params as they arrive.
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-slate-200">
            <div className="bg-green-100 p-2 rounded-full text-green-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            </div>
            <div>
              <strong className="block text-slate-900">Replay Requests</strong>
              Resend captured requests to your local environment or other APIs.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
