'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReplayButtonProps {
  requestId: string;
}

export function ReplayButton({ requestId }: ReplayButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleReplay = async () => {
    const targetUrl = prompt('Enter the target URL to replay this request to:', 'http://localhost:3000/api/ingest/YOUR_WEBHOOK_ID');

    if (!targetUrl) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/requests/${requestId}/replay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(`Replay failed: ${data.error || 'Unknown error'}`);
      } else {
        alert(`Replay successful! Status: ${data.status}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      alert(`Replay error: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleReplay}
      disabled={loading}
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 w-9",
        loading && "animate-spin"
      )}
      title="Replay Request"
    >
      <RefreshCw className="h-4 w-4" />
      <span className="sr-only">Replay</span>
    </button>
  );
}
