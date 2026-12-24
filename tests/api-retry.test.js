import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, shouldRetryQuery } from '@/lib/api-client';

describe('API auth and retry handling', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('does not retry 4xx errors but allows limited transient retries', () => {
    expect(shouldRetryQuery(0, { status: 401 })).toBe(false);
    expect(shouldRetryQuery(0, { status: 403 })).toBe(false);
    expect(shouldRetryQuery(0, { status: 429 })).toBe(false);
    expect(shouldRetryQuery(0, { status: 503 })).toBe(true);
    expect(shouldRetryQuery(2, { status: 503 })).toBe(false);
  });

  it('requests session refresh on a role denial without weakening authorization', async () => {
    const dispatchEvent = vi.fn();
    vi.stubGlobal('window', { dispatchEvent });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403, json: async () => ({ success: false, message: 'Access denied for your role' }) }));
    await expect(apiRequest('/api/admin/companies')).rejects.toMatchObject({ status: 403 });
    expect(dispatchEvent).toHaveBeenCalledOnce();
    expect(dispatchEvent.mock.calls[0][0].type).toBe('gp:auth-stale');
  });

  it('does not trigger an auth refresh for an ordinary business rejection', async () => {
    const dispatchEvent = vi.fn();
    vi.stubGlobal('window', { dispatchEvent });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403, json: async () => ({ success: false, message: 'Company account is inactive' }) }));
    await expect(apiRequest('/api/companies/payouts')).rejects.toMatchObject({ status: 403 });
    expect(dispatchEvent).not.toHaveBeenCalled();
  });
});
