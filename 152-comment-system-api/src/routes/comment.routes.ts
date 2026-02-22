import { Router } from 'express';
import {
  createComment,
  getComments,
  updateComment,
  deleteComment,
  voteComment,
  reportComment,
} from '../controllers/comment.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { userRateLimitMiddleware } from '../middleware/rate-limit';
import { validate } from '../middleware/validate';
import {
  createCommentSchema,
  updateCommentSchema,
} from '../schemas/comment.schema';
import { voteSchema, reportSchema } from '../schemas/interaction.schema';

const router = Router();

router.get('/', optionalAuthenticate, getComments);
router.post(
  '/',
  authenticate,
  userRateLimitMiddleware,
  validate(createCommentSchema),
  createComment,
);
router.put(
  '/:id',
  authenticate,
  userRateLimitMiddleware,
  validate(updateCommentSchema),
  updateComment,
);
router.delete('/:id', authenticate, userRateLimitMiddleware, deleteComment);

router.post(
  '/:id/vote',
  authenticate,
  userRateLimitMiddleware,
  validate(voteSchema),
  voteComment,
);
router.post(
  '/:id/report',
  authenticate,
  userRateLimitMiddleware,
  validate(reportSchema),
  reportComment,
);

export default router;
