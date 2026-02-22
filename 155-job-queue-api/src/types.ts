export interface Job {
  id: string;
  type: string;
  payload: any;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'dead_letter';
  created_at: number;
  updated_at: number;
  retry_count: number;
  max_retries: number;
  last_error?: string;
  next_retry_at?: number;
  result?: any;
}

export interface EnqueueOptions {
  max_retries?: number;
}
