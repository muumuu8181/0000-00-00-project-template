export interface Event {
  id?: number;
  title: string;
  description?: string;
  start_time: string; // ISO 8601
  end_time: string; // ISO 8601
  recurrence?: 'DAILY' | 'WEEKLY' | null;
  created_at?: string;
}

export interface Invite {
  id?: number;
  event_id: number;
  email: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at?: string;
}

export interface CreateEventInput {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  recurrence?: 'DAILY' | 'WEEKLY' | null;
  attendees?: string[]; // list of emails
}

export interface AvailabilityRequest {
  start_time: string;
  end_time: string;
}
