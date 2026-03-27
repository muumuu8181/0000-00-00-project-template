import { getDb } from '../db';
import { CreateEventInput, Event, Invite, AvailabilityRequest } from '../models/types';
import { addDays, addWeeks, parseISO, isBefore, isAfter } from 'date-fns';
import { NotificationService } from './notificationService';

// Helper to check overlap manually to ensure "touching" intervals don't conflict
// (e.g. event A ends at 10:00, event B starts at 10:00 -> No conflict)
const doIntervalsOverlap = (startA: Date, endA: Date, startB: Date, endB: Date): boolean => {
  return startA < endB && startB < endA;
};

// Helper to expand events
const expandEvent = (event: Event, rangeStart: Date, rangeEnd: Date): Event[] => {
  const instances: Event[] = [];
  const eventStart = parseISO(event.start_time);
  const eventEnd = parseISO(event.end_time);
  const duration = eventEnd.getTime() - eventStart.getTime();

  if (!event.recurrence) {
    if (doIntervalsOverlap(eventStart, eventEnd, rangeStart, rangeEnd)) {
      instances.push(event);
    }
    return instances;
  }

  // Recurrence expansion
  let currentStart = new Date(eventStart); // copy
  // Safety limit: 1 year ahead or 100 occurrences
  let count = 0;
  const maxCount = 100;

  // We need to look ahead enough.
  // If event started in past, we need to fast forward to rangeStart roughly?
  // For MVP, simplistic iteration is fine if dataset is small.
  // Optimization: jump to start if consistent interval.

  while (isBefore(currentStart, rangeEnd) && count < maxCount) {
    const currentEnd = new Date(currentStart.getTime() + duration);

    if (doIntervalsOverlap(currentStart, currentEnd, rangeStart, rangeEnd)) {
        instances.push({
            ...event,
            start_time: currentStart.toISOString(),
            end_time: currentEnd.toISOString(),
            // We keep the original ID so we know which series it belongs to
        });
    }

    if (event.recurrence === 'DAILY') {
        currentStart = addDays(currentStart, 1);
    } else if (event.recurrence === 'WEEKLY') {
        currentStart = addWeeks(currentStart, 1);
    } else {
        break;
    }
    count++;
  }

  return instances;
};

export class EventService {
  /**
   * Creates a new event, checking for conflicts with existing events.
   * Handles recurring events by expanding instances and checking overlaps.
   * Sends invites to attendees if specified.
   *
   * @param input The event details
   * @throws Error if a conflict is detected
   */
  static async createEvent(input: CreateEventInput): Promise<Event> {
    const db = await getDb();

    const newStart = parseISO(input.start_time);
    const newEnd = parseISO(input.end_time);
    const duration = newEnd.getTime() - newStart.getTime();

    // Define window for conflict check. Let's say 3 months for recurring check.
    const checkEnd = input.recurrence ? addWeeks(newStart, 12) : newEnd;

    // Fetch potential conflicts
    const candidates = await db.all<Event[]>(
        `SELECT * FROM events WHERE recurrence IS NOT NULL OR (start_time < ? AND end_time > ?)`,
        checkEnd.toISOString(), newStart.toISOString()
    );

    // Expand candidates
    const busySlots: {start: Date, end: Date}[] = [];
    for (const cand of candidates) {
        const instances = expandEvent(cand, newStart, checkEnd);
        instances.forEach(i => busySlots.push({ start: parseISO(i.start_time), end: parseISO(i.end_time) }));
    }

    // Expand new event
    const newInstances: {start: Date, end: Date}[] = [];
    if (!input.recurrence) {
        newInstances.push({ start: newStart, end: newEnd });
    } else {
        let current = new Date(newStart);
        while (isBefore(current, checkEnd)) {
             newInstances.push({ start: current, end: new Date(current.getTime() + duration) });
             if (input.recurrence === 'DAILY') current = addDays(current, 1);
             else if (input.recurrence === 'WEEKLY') current = addWeeks(current, 1);
        }
    }

    // Check overlap
    for (const newInst of newInstances) {
        for (const busy of busySlots) {
            if (doIntervalsOverlap(newInst.start, newInst.end, busy.start, busy.end)) {
                throw new Error(`Conflict detected at ${newInst.start.toISOString()}`);
            }
        }
    }

    // Start transaction
    await db.run('BEGIN');

    try {
      // Create event
      const result = await db.run(
        `INSERT INTO events (title, description, start_time, end_time, recurrence) VALUES (?, ?, ?, ?, ?)`,
        input.title, input.description, input.start_time, input.end_time, input.recurrence
      );

      const eventId = result.lastID;

      // Handle Invites
      if (input.attendees && input.attendees.length > 0) {
          for (const email of input.attendees) {
               const inviteRes = await db.run(
                   `INSERT INTO invites (event_id, email) VALUES (?, ?)`,
                   eventId, email
               );
               const invite: Invite = { id: inviteRes.lastID, event_id: eventId!, email, status: 'pending' };
               await NotificationService.sendInvite(invite);
          }
      }

      await db.run('COMMIT');

      return {
          id: eventId,
          ...input
      };
    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }
  }

  /**
   * Retrieves events within a specified date range.
   * Expands recurring events into multiple instances if they occur within the range.
   *
   * @param start ISO 8601 start string
   * @param end ISO 8601 end string
   * @returns List of events (including recurring instances)
   */
  static async getEvents(start: string, end: string): Promise<Event[]> {
     const db = await getDb();
     const rangeStart = parseISO(start);
     const rangeEnd = parseISO(end);

     const events = await db.all<Event[]>(
        `SELECT * FROM events WHERE recurrence IS NOT NULL OR (start_time < ? AND end_time > ?)`,
        end, start
     );

     let expanded: Event[] = [];
     for (const e of events) {
         expanded = expanded.concat(expandEvent(e, rangeStart, rangeEnd));
     }

     return expanded.sort((a, b) => parseISO(a.start_time).getTime() - parseISO(b.start_time).getTime());
  }

  /**
   * Calculates free time slots within a given period.
   * Subtracts existing event durations (including recurring ones) from the total window.
   *
   * @param req The availability request containing start and end times
   * @returns List of available time intervals
   */
  static async checkAvailability(req: AvailabilityRequest): Promise<{start: string, end: string}[]> {
      const start = parseISO(req.start_time);
      const end = parseISO(req.end_time);

      // Get all events in the range
      const busyEvents = await this.getEvents(req.start_time, req.end_time);

      const freeSlots: {start: string, end: string}[] = [];
      let lastEnd = start;

      for (const busy of busyEvents) {
          const busyStart = parseISO(busy.start_time);
          const busyEnd = parseISO(busy.end_time);

          // If there is a gap between lastEnd and busyStart
          if (isBefore(lastEnd, busyStart)) {
              freeSlots.push({
                  start: lastEnd.toISOString(),
                  end: busyStart.toISOString()
              });
          }

          // Move lastEnd to the furthest point reached
          if (isAfter(busyEnd, lastEnd)) {
              lastEnd = busyEnd;
          }
      }

      // Check final gap
      if (isBefore(lastEnd, end)) {
          freeSlots.push({
              start: lastEnd.toISOString(),
              end: end.toISOString()
          });
      }

      return freeSlots;
  }
}
