import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validation';
import { rbacService } from '../services/rbacService';
import { protect } from '../middleware/auth';
import { AppError } from '../utils/AppError';

const router = Router();

// Schemas
const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    parentRoleId: z.string().uuid().optional(),
  }),
});

const createPermissionSchema = z.object({
  body: z.object({
    resource: z.string().min(1),
    action: z.string().min(1),
    description: z.string().optional(),
  }),
});

const assignPermissionSchema = z.object({
  params: z.object({
    roleId: z.string().uuid(),
  }),
  body: z.object({
    permissionId: z.string().uuid(),
  }),
});

const assignRoleSchema = z.object({
  params: z.object({
    userId: z.string().uuid(),
  }),
  body: z.object({
    roleId: z.string().uuid(),
  }),
});

const checkAccessSchema = z.object({
  query: z.object({
    userId: z.string().uuid(),
    resource: z.string().min(1),
    action: z.string().min(1),
  }),
});

const createUserSchema = z.object({
  body: z.object({
    username: z.string().min(1),
    password: z.string().min(1),
  }),
});

// Routes

// Public route to create users (for testing/initial setup)
router.post('/users', validate(createUserSchema), (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = rbacService.createUser(username, password);
    res.status(201).json(user);
  } catch (e: any) {
    if (e.message && e.message.includes('UNIQUE constraint failed')) {
      return next(new AppError('Username already exists', 400));
    }
    next(e);
  }
});

router.use(protect);

router.post('/roles', validate(createRoleSchema), (req, res, next) => {
  try {
    const { name, description, parentRoleId } = req.body;
    const role = rbacService.createRole(name, description, parentRoleId);
    res.status(201).json(role);
  } catch (error: any) {
    if (error.message && error.message.includes('UNIQUE constraint failed')) {
      return next(new AppError('Role name already exists', 400));
    }
    if (
      error.message &&
      error.message.includes('FOREIGN KEY constraint failed')
    ) {
      return next(new AppError('Parent role ID not found', 400));
    }
    next(error);
  }
});

router.get('/roles', (req, res) => {
  const roles = rbacService.getRoles();
  res.json(roles);
});

router.post(
  '/permissions',
  validate(createPermissionSchema),
  (req, res, next) => {
    try {
      const { resource, action, description } = req.body;
      const permission = rbacService.createPermission(
        resource,
        action,
        description,
      );
      res.status(201).json(permission);
    } catch (error: any) {
      if (error.message && error.message.includes('UNIQUE constraint failed')) {
        return next(new AppError('Permission already exists', 400));
      }
      next(error);
    }
  },
);

router.get('/permissions', (req, res) => {
  const permissions = rbacService.getPermissions();
  res.json(permissions);
});

router.post(
  '/roles/:roleId/permissions',
  validate(assignPermissionSchema),
  (req, res, next) => {
    try {
      const { roleId } = req.params;
      const { permissionId } = req.body;
      rbacService.assignPermissionToRole(roleId as string, permissionId);
      res.status(200).json({ message: 'Permission assigned' });
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/users/:userId/roles',
  validate(assignRoleSchema),
  (req, res, next) => {
    try {
      const { userId } = req.params;
      const { roleId } = req.body;
      rbacService.assignRoleToUser(userId as string, roleId);
      res.status(200).json({ message: 'Role assigned' });
    } catch (error) {
      next(error);
    }
  },
);

router.get('/check-access', validate(checkAccessSchema), (req, res) => {
  const { userId, resource, action } = req.query as any;
  const allowed = rbacService.checkAccess(userId, resource, action);
  res.json({ allowed });
});

export default router;
