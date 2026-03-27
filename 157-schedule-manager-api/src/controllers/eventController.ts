import { Request, Response, NextFunction } from 'express';
import { EventService } from '../services/eventService';

export class EventController {
  /**
   * Creates a new event.
   * Validates conflict and sends invites if attendees are provided.
   */
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await EventService.createEvent(req.body);
      res.status(201).json(event);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Lists events within a specified date range.
   * Expands recurring events into individual instances.
   */
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { start, end } = req.query as { start: string, end: string };
      // Default to today/next 7 days if not provided
      const startDate = start || new Date().toISOString();
      const endDate = end || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const events = await EventService.getEvents(startDate, endDate);
      res.json(events);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Checks for available time slots within a given range.
   * Returns a list of free intervals.
   */
  static async availability(req: Request, res: Response, next: NextFunction) {
    try {
      const slots = await EventService.checkAvailability(req.body);
      res.json(slots);
    } catch (error) {
      next(error);
    }
  }
}
