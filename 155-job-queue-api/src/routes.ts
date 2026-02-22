import { Router } from 'express';
import { z } from 'zod';
import { JobQueue } from './queue';

const router = Router();
const queue = new JobQueue();

const enqueueSchema = z.object({
  type: z.string().min(1),
  payload: z.any(),
  options: z.object({
    max_retries: z.number().int().min(0).optional(),
  }).optional(),
});

router.post('/jobs', (req, res) => {
  try {
    const { type, payload, options } = enqueueSchema.parse(req.body);
    const job = queue.enqueue(type, payload, options);
    res.status(201).json(job);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
});

const pollSchema = z.object({
  types: z.string().optional(), // Comma-separated types
});

router.get('/jobs/poll', (req, res) => {
  try {
    const { types } = pollSchema.parse(req.query);
    const supportedTypes = types ? types.split(',') : undefined;
    const job = queue.dequeue(supportedTypes);

    if (job) {
      res.json(job);
    } else {
      res.status(204).send();
    }
  } catch (error) {
     if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
});

const completeSchema = z.object({
  result: z.any(),
});

router.post('/jobs/:id/complete', (req, res) => {
  try {
    const { id } = req.params;
    const { result } = completeSchema.parse(req.body);
    queue.complete(id, result);
    res.json({ message: 'Job completed' });
  } catch (error) {
     if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({ error: 'Job not found' });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
});

const failSchema = z.object({
  error: z.string(),
});

router.post('/jobs/:id/fail', (req, res) => {
  try {
    const { id } = req.params;
    const { error } = failSchema.parse(req.body);
    queue.fail(id, error);
    res.json({ message: 'Job failed' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({ error: 'Job not found' });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
});

router.get('/jobs/:id', (req, res) => {
    try {
        const { id } = req.params;
        const job = queue.getJob(id);
        if (job) {
            res.json(job);
        } else {
            res.status(404).json({ error: 'Job not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;
