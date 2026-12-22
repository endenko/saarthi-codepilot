import * as Sentry from '@sentry/node';
import { AppConfig } from '../../config/env';
import { Logger, redactSecrets } from '../../utils/logger';

let sentryInitialized = false;

/**
 * Step 30: Initializes Sentry crash & error monitoring for backend-api.
 * Scrubs any accidentally captured secrets/tokens before events leave the server.
 */
export function initSentry(config: AppConfig, logger: Logger): boolean {
  if (!config.SENTRY_DSN) {
    return false;
  }

  if (sentryInitialized) {
    return true;
  }

  Sentry.init({
    dsn: config.SENTRY_DSN,
    environment: config.SENTRY_ENVIRONMENT || config.NODE_ENV,
    tracesSampleRate: config.NODE_ENV === 'production' ? 0.2 : 1.0,
    beforeSend(event) {
      if (event.message) {
        event.message = redactSecrets(event.message);
      }
      if (event.request?.headers) {
        delete event.request.headers.authorization;
        delete event.request.headers['x-saarthi-signature'];
        delete event.request.headers.cookie;
      }
      return event;
    },
  });

  sentryInitialized = true;
  logger.info('Sentry error monitoring initialized', {
    environment: config.SENTRY_ENVIRONMENT || config.NODE_ENV,
  });
  return true;
}

export function isSentryEnabled(): boolean {
  return sentryInitialized;
}

export function captureBackendException(
  error: unknown,
  context?: Record<string, unknown>
): void {
  if (!sentryInitialized) return;
  Sentry.withScope((scope) => {
    if (context) {
      scope.setContext('saarthi_request', context);
    }
    Sentry.captureException(error);
  });
}
