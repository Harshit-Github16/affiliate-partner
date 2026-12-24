import { describe, it, expect, vi } from 'vitest';
import { runInNewContext } from 'node:vm';
import { GET } from '@/app/sdk/v1.js/route';

function storage() {
  const entries = new Map();
  return { get length() { return entries.size; }, getItem: (k) => entries.get(k) ?? null,
    setItem: (k, v) => entries.set(k, v), removeItem: (k) => entries.delete(k), key: (i) => [...entries.keys()][i] };
}

describe('SDK consent', () => {
  it('does not send attribution until granted, then clears local data on withdrawal', async () => {
    const response = await GET(new Request('https://example.invalid/sdk/v1.js'));
    const source = await response.text();
    const fetchMock = vi.fn().mockResolvedValue({ json: async () => ({ success: true, data: { code: 'PARTNER', expiresAt: '2099-01-01T00:00:00Z' } }) });
    const win = { location: { search: '?ref=PARTNER', href: 'https://shop.invalid/?ref=PARTNER' }, localStorage: storage(), sessionStorage: storage() };
    const doc = { currentScript: { getAttribute: (name) => name === 'data-project-key' ? 'pk_test' : null }, referrer: '', cookie: '' };
    runInNewContext(source, { window: win, document: doc, fetch: fetchMock, URLSearchParams, Date, Math, Promise });
    expect(fetchMock).not.toHaveBeenCalled();
    expect((await win.GrowPartner.trackSignup('customer')).reason).toBe('consent_required');
    win.GrowPartner.setConsent(true);
    await vi.waitFor(() => expect(win.GrowPartner.getAttribution()?.code).toBe('PARTNER'));
    win.GrowPartner.setConsent(false);
    expect(win.localStorage.getItem('gp_attribution_v1')).toBeNull();
    expect(win.localStorage.getItem('gp_visitor_id_v1')).toBeNull();
    expect(doc.cookie).toContain('gp_ref=;');
    expect((await win.GrowPartner.applyPromoCode('PARTNER')).reason).toBe('consent_required');
  });
});
