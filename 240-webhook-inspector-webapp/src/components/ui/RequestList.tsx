import { formatDistanceToNow } from 'date-fns';
import { Request } from '@/lib/types';
import { cn } from '@/lib/utils';
import { MethodBadge } from './MethodBadge';

interface RequestListProps {
  requests: Request[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function RequestList({ requests, selectedId, onSelect }: RequestListProps) {
  if (requests.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No requests captured yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full flex-1 overflow-y-auto divide-y divide-border">
      {requests.map((req) => (
        <button
          key={req.id}
          onClick={() => onSelect(req.id)}
          className={cn(
            "flex flex-col items-start p-4 hover:bg-muted/50 transition-colors w-full text-left",
            selectedId === req.id && "bg-muted"
          )}
        >
          <div className="flex items-center justify-between w-full mb-1">
            <MethodBadge method={req.method} />
            <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
              {formatDistanceToNow(new Date(req.timestamp), { addSuffix: true })}
            </span>
          </div>
          <div className="text-xs text-muted-foreground truncate w-full mt-1 font-mono">
            {Object.keys(req.query_params).length > 0
              ? '?' + new URLSearchParams(req.query_params).toString()
              : '/'}
          </div>
        </button>
      ))}
    </div>
  );
}
