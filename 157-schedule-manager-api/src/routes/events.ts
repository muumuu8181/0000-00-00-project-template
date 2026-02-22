import { Router } from 'express';
import { EventController } from '../controllers/eventController';
import { validate } from '../middlewares/validate';
import { createEventSchema, getEventsSchema, availabilitySchema } from '../schemas/eventSchema';

const router = Router();

router.post(
  '/',
  validate(createEventSchema),
  EventController.create
);

router.get(
  '/',
  validate(getEventsSchema),
  EventController.list
);

router.post(
  '/availability',
  validate(availabilitySchema),
  EventController.availability
);

export default router;
