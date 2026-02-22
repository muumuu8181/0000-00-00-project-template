import { cn } from '@/lib/utils';

export function MethodBadge({ method }: { method: string }) {
  const methodColors: Record<string, string> = {
    GET: 'bg-green-100 text-green-800 border-green-200',
    POST: 'bg-blue-100 text-blue-800 border-blue-200',
    PUT: 'bg-orange-100 text-orange-800 border-orange-200',
    DELETE: 'bg-red-100 text-red-800 border-red-200',
    PATCH: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    HEAD: 'bg-gray-100 text-gray-800 border-gray-200',
    OPTIONS: 'bg-purple-100 text-purple-800 border-purple-200',
  };

  const defaultColor = 'bg-gray-100 text-gray-800 border-gray-200';

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide",
        methodColors[method.toUpperCase()] || defaultColor
      )}
    >
      {method}
    </span>
  );
}
