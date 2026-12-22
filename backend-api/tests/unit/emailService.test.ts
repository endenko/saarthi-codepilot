import { describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../../src/config/env';
import { EmailService } from '../../src/services/crm/emailService';
import { WELCOME_EMAIL_COPY } from '../../src/types/contracts';
import { createLogger } from '../../src/utils/logger';

describe('Transactional Welcome EmailService (Resend API)', () => {
  it('returns local-preview honestly when RESEND_API_KEY is not configured', async () => {
    const config = loadConfig({ NODE_ENV: 'test', RESEND_API_KEY: '' });
    const service = new EmailService(config, createLogger(true));
    expect(service.isConfigured()).toBe(false);

    const res = await service.sendWelcomeEmail({
      to: 'dev@example.com',
      name: 'Dev User',
    });
    expect(res.sent).toBe(false);
    expect(res.provider).toBe('local-preview');
  });

  it('posts exact Karya Saarthi welcome copy to Resend API when configured', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      RESEND_API_KEY: 're_live_test_key_123456',
      WELCOME_EMAIL_FROM: 'Saarthi CodePilot <codepilot@karyasaarthi.com>',
    });
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 'email_resend_001' }), { status: 200 })
    );

    const service = new EmailService(
      config,
      createLogger(true),
      mockFetch as unknown as typeof fetch
    );
    expect(service.isConfigured()).toBe(true);

    const res = await service.sendWelcomeEmail({
      to: 'arjun@devstudio.io',
      name: 'Arjun',
    });

    expect(res.sent).toBe(true);
    expect(res.provider).toBe('resend');
    expect(res.messageId).toBe('email_resend_001');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer re_live_test_key_123456'
    );
    const body = JSON.parse(String(init.body));
    expect(body.to).toEqual(['arjun@devstudio.io']);
    expect(body.text).toContain(WELCOME_EMAIL_COPY);
  });
});
