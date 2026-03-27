import { z } from 'zod';

export const createEventSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    start_time: z.string().datetime({ message: "Invalid ISO 8601 date" }),
    end_time: z.string().datetime({ message: "Invalid ISO 8601 date" }),
    recurrence: z.enum(['DAILY', 'WEEKLY']).nullable().optional(),
    attendees: z.array(z.string().email()).optional(),
  }).refine((data) => new Date(data.start_time) < new Date(data.end_time), {
    message: "Start time must be before end time",
    path: ["end_time"],
  }),
});

export const getEventsSchema = z.object({
  query: z.object({
    start: z.string().datetime().optional(),
    end: z.string().datetime().optional(),
  }),
});

export const availabilitySchema = z.object({
  body: z.object({
    start_time: z.string().datetime(),
    end_time: z.string().datetime(),
  }).refine((data) => new Date(data.start_time) < new Date(data.end_time), {
    message: "Start time must be before end time",
    path: ["end_time"],
  }),
});
