import { Router } from 'express';
import { DataStore, toPublicUser } from '../db/repositories';
import { createRequireAuthMiddleware } from '../middleware/auth';
import { JwtService } from '../services/auth/jwtService';
import { hashPassword, verifyPassword } from '../services/auth/passwordService';
import { CRMService } from '../services/crm/crmService';
import { LoginInputSchema, RegisterInputSchema } from '../types/contracts';
import { UnauthorizedError, ValidationError } from '../utils/errors';
import { sanitizePlainText } from '../utils/sanitizer';

export interface AuthRouterDeps {
  store: DataStore;
  jwtService: JwtService;
  crmService: CRMService;
}

export function createAuthRouter({ store, jwtService, crmService }: AuthRouterDeps): Router {
  const router = Router();
  const requireAuth = createRequireAuthMiddleware(jwtService);

  router.post('/register', async (req, res, next) => {
    try {
      const parsed = RegisterInputSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid registration payload', parsed.error.flatten());
      }

      const cleanName = sanitizePlainText(parsed.data.name);
      if (!cleanName) {
        throw new ValidationError('Name cannot be empty after sanitisation');
      }

      const cleanPhone = parsed.data.phone ? sanitizePlainText(parsed.data.phone) : null;
      const passwordHash = hashPassword(parsed.data.password);

      const user = await store.createUser({
        name: cleanName,
        email: parsed.data.email.toLowerCase(),
        phone: cleanPhone,
        passwordHash,
        plan: 'free',
      });

      if (cleanPhone) {
        await crmService.syncExtensionSignup({
          userId: user.id,
          name: user.name,
          email: user.email,
          phone: cleanPhone,
          platform: 'vscode',
          idempotencyKey: `register:${user.id}`,
        });
      }

      const { token, expiresIn } = jwtService.signAccessToken(user);
      res.status(201).json({
        token,
        expiresIn,
        user: toPublicUser(user),
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const parsed = LoginInputSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid login payload', parsed.error.flatten());
      }

      const user = await store.findUserByEmail(parsed.data.email);
      if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
        throw new UnauthorizedError('Invalid email or password');
      }

      const { token, expiresIn } = jwtService.signAccessToken(user);
      res.status(200).json({
        token,
        expiresIn,
        user: toPublicUser(user),
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const user = await store.findUserById(req.authUser!.sub);
      if (!user) {
        throw new UnauthorizedError('Authenticated user account no longer exists');
      }
      res.status(200).json({ user: toPublicUser(user) });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
