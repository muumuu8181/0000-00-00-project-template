export interface Webhook {
  id: string;
  created_at: string;
  name?: string; // Optional friendly name
}

export interface Request {
  id: string;
  webhook_id: string;
  method: string;
  headers: Record<string, string>;
  body: string | null;
  query_params: Record<string, string>;
  timestamp: string;
}

export interface RequestRow {
  id: string;
  webhook_id: string;
  method: string;
  headers: string; // JSON string
  body: string | null;
  query_params: string; // JSON string
  timestamp: string;
}
