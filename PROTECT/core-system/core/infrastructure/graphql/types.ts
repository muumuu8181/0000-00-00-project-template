export interface GraphQLConfig {
  httpUri: string;
  wsUri?: string;
  debug?: boolean;
}

// Example domain types for demonstration
export interface StepRecord {
  id: string;
  date: string;
  count: number;
  note?: string;
  timestamp: string;
}

export interface StepRecordInput {
  date: string;
  count: number;
  note?: string;
}

// Generic response wrapper if needed, though Apollo handles data directly
export interface QueryResponse<T> {
  data: T;
  errors?: any[];
}
