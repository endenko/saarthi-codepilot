import { RequestHandler, Router } from 'express';
import { AppConfig } from '../config/env';
import { DataStore, toPublicUser } from '../db/repositories';
import { JwtService } from '../services/auth/jwtService';
import { hashPassword } from '../services/auth/passwordService';
import { CRMService, verifyWebhookSignature } from '../services/crm/crmService';
import { ExtensionSignupInputSchema } from '../types/contracts';
import { UnauthorizedError, ValidationError } from '../utils/errors';
import { sanitizePlainText } from '../utils/sanitizer';

export interface WebhookRouterDeps {
  config: AppConfig;
  store: DataStore;
  jwtService: JwtService;
  crmService: CRMService;
}

/**
 * Steps 10 & 11: CRM Webhook Endpoints.
 * Exposes both POST /api/webhooks/user-signup (Step 10) and alias
 * POST /api/webhooks/extension-signup (CRM Data Sync Workflow) so every
 * extension client maps Name, Email, and Phone into Karya Saarthi CRM with
 * Source = "Saarthi CodePilot" and Interest = "Tech/Development Services".
 */
export function createWebhookRouter({
  config,
  store,
  jwtService,
  crmService,
}: WebhookRouterDeps): Router {
  const router = Router();

  const handleExtensionSignup: RequestHandler = async (req, res, next) => {
    try {
      if (config.CRM_WEBHOOK_SECRET) {
        const signature = req.header('x-saarthi-signature');
        const rawBody = req.rawBody ?? JSON.stringify(req.body ?? {});
        if (!verifyWebhookSignature(rawBody, signature, config.CRM_WEBHOOK_SECRET)) {
          throw new UnauthorizedError('Invalid webhook HMAC signature');
        }
      }

      const parsed = ExtensionSignupInputSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid extension signup payload', parsed.error.flatten());
      }

      const cleanName = sanitizePlainText(parsed.data.name);
      const cleanPhone = sanitizePlainText(parsed.data.phone);
      if (!cleanName || !cleanPhone) {
        throw new ValidationError('Name and phone are required after sanitisation');
      }

      let user = await store.findUserByEmail(parsed.data.email);
      if (!user) {
        user = await store.createUser({
          name: cleanName,
          email: parsed.data.email,
          phone: cleanPhone,
          passwordHash: parsed.data.password ? hashPassword(parsed.data.password) : null,
          plan: 'free',
        });
      }

      const idempotencyKey =
        req.header('idempotency-key')?.trim() ||
        `ext-signup:${parsed.data.platform}:${parsed.data.email}`;

      const syncResult = await crmService.syncExtensionSignup({
        userId: user.id,
        name: cleanName,
        email: parsed.data.email,
        phone: cleanPhone,
        platform: parsed.data.platform,
        idempotencyKey,
      });

      const { token, expiresIn } = jwtService.signAccessToken(user);

      res.status(syncResult.replayed ? 200 : 201).json({
        token,
        expiresIn,
        user: toPublicUser(user),
        lead: {
          id: syncResult.lead.id,
          source: syncResult.lead.source,
          interest: syncResult.lead.interest,
          crmSyncStatus: syncResult.lead.crmSyncStatus,
          crmDeliveryMode: syncResult.crmDeliveryMode,
          emailDeliveryMode: syncResult.emailDeliveryMode,
          welcomeEmailTriggered: syncResult.lead.welcomeEmailTriggered,
          welcomeEmailMessage: syncResult.lead.welcomeEmailMessage,
          replayed: syncResult.replayed,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  router.post('/user-signup', handleExtensionSignup);
  router.post('/extension-signup', handleExtensionSignup);

  return router;
}
