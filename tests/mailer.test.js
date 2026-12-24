import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ sendMail: vi.fn(), createTransport: vi.fn() }));
vi.mock('nodemailer', () => ({ default: { createTransport: mocks.createTransport } }));

describe('SMTP mailer', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); vi.clearAllMocks(); });

  it('returns unavailable when SMTP is not configured', async () => {
    vi.stubEnv('EMAIL_HOST', '');
    const { sendEmail } = await import('@/lib/mailer');
    expect(await sendEmail({ to: 'test@example.invalid', subject: 'Test' })).toEqual({ delivered: false, preview: true });
    expect(mocks.createTransport).not.toHaveBeenCalled();
  });

  it('uses authenticated SMTP with TLS and reports acceptance', async () => {
    vi.stubEnv('EMAIL_HOST', 'smtp.test.invalid');
    vi.stubEnv('EMAIL_PORT', '587');
    vi.stubEnv('EMAIL_USER', 'test-user');
    vi.stubEnv('EMAIL_PASSWORD', 'test-password');
    vi.stubEnv('EMAIL_FROM', 'Test <no-reply@example.invalid>');
    mocks.sendMail.mockResolvedValue({ messageId: 'test-message' });
    mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail });
    const { sendEmail } = await import('@/lib/mailer');
    const result = await sendEmail({ to: 'recipient@example.invalid', subject: 'Verify', text: 'Test' });
    expect(mocks.createTransport).toHaveBeenCalledWith(expect.objectContaining({ host: 'smtp.test.invalid', port: 587, requireTLS: true }));
    expect(result).toEqual({ delivered: true, messageId: 'test-message' });
  });
});
