import { getPublicAppUrl } from '@/lib/app-url';

export const runtime = 'nodejs';

export async function GET(req) {
  const origin = new URL(req.url).origin;
  const fallbackOrigin = getPublicAppUrl();

  const sdkSource = `(function(window, document) { 'use strict';
  if ((window.PartnerZee && window.PartnerZee.__initialized) || (window.GrowPartner && window.GrowPartner.__initialized)) return;

  var scriptEl = document.currentScript || document.querySelector('script[data-project-key]');
  var projectKey = scriptEl ? scriptEl.getAttribute('data-project-key') : '';
  var apiBase = ((scriptEl && scriptEl.getAttribute('data-api-base')) || '${origin}').replace(/\\/+$/, '');
  var fallbackApiBase = ((scriptEl && scriptEl.getAttribute('data-fallback-api-base')) || '${fallbackOrigin}').replace(/\\/+$/, '');
  var STORAGE_KEY = 'gp_attribution_v1';
  var VISITOR_KEY = 'gp_visitor_id_v1';

  function hasConsent() {
    return window.PartnerZeeConsent === true || window.GrowPartnerConsent === true; }

  function getVisitorId() {
    if (!hasConsent()) return null;
    try {
      var id = window.localStorage.getItem(VISITOR_KEY);
      if (!id) {
        id = 'gpv_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        window.localStorage.setItem(VISITOR_KEY, id); }
      return id; } catch (e) {
      return 'gpv_' + Math.random().toString(36).slice(2); } }

  function readStorage() {
    if (!hasConsent()) return null;
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
        window.localStorage.removeItem(STORAGE_KEY);
        return null; }
      return parsed; } catch (e) {
      return null; } }

  function writeStorage(payload) {
    if (!hasConsent()) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      var expires = payload.expiresAt ? '; expires=' + new Date(payload.expiresAt).toUTCString() : '';
      document.cookie = 'gp_ref=' + encodeURIComponent(payload.code) + expires + '; path=/; SameSite=Lax'; } catch (e) {} }

  function postToBase(base, path, body) {
    return fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Project-Key': projectKey },
      body: JSON.stringify(body),
      keepalive: true }).then(function(r) {
      if (r.status >= 500) throw new Error('HTTP_' + r.status);
      return r.json(); }); }

  function sendJson(path, body) {
    return postToBase(apiBase, path, body).catch(function(err) {
      if (!fallbackApiBase || fallbackApiBase === apiBase) throw err;
      return postToBase(fallbackApiBase, path, body).then(function(res) {
        apiBase = fallbackApiBase;
        return res; }); }); }

  function captureCode(code, source, extra) {
    if (!hasConsent()) return Promise.resolve({ success: false, reason: 'consent_required' });
    if (!projectKey || !code) return Promise.resolve({ success: false });
    var visitorId = getVisitorId();
    var dedupKey = 'gp_sent_' + source + '_' + code;
    try {
      if (source === 'link' && !(extra && extra.plan) && window.sessionStorage.getItem(dedupKey)) {
        return Promise.resolve({ success: true, deduplicated: true, data: readStorage() }); } } catch (e) {}

    var body = {
      projectKey: projectKey,
      visitorId: visitorId,
      code: String(code).trim().toUpperCase(),
      source: source || 'link',
      landingUrl: window.location.href,
      referrerUrl: document.referrer || '' };
    if (extra && extra.plan) {
      body.plan = extra.plan; }

    return sendJson('/api/tracking/attribution', body).then(function(res) {
      if (res && res.success && res.data) {
        writeStorage({
          code: res.data.code,
          source: res.data.source || source,
          visitorId: visitorId,
          expiresAt: res.data.expiresAt,
          plan: res.data.plan || null,
          program: res.data.program || null,
          plans: res.data.plans || [],
          coupon: res.data.coupon || null });
        try { window.sessionStorage.setItem(dedupKey, '1'); } catch (e) {} }
      return res; }); }

  function getUrlReferralCode() {
    try {
      var params = new URLSearchParams(window.location.search);
      var code = params.get('ref') || params.get('pz_ref') || params.get('gp_ref') || params.get('referral');
      return code ? String(code).trim().toUpperCase() : null;
    } catch (e) {
      return null;
    }
  }

  function detectUrlReferral() {
    var code = getUrlReferralCode();
    if (code) {
      captureCode(code, 'link');
    }
  }

  var sdkInstance = {
    __initialized: true,
    version: '1.0.0',
    getAttribution: function() { return readStorage(); },
    getVisitorId: getVisitorId,
    setConsent: function(granted) {
      var allow = granted === true;
      window.PartnerZeeConsent = allow;
      window.GrowPartnerConsent = allow;
      if (allow) { detectUrlReferral(); return; }
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(VISITOR_KEY);
        for (var i = window.sessionStorage.length - 1; i >= 0; i--) {
          var key = window.sessionStorage.key(i);
          if (key && key.indexOf('gp_sent_') === 0) window.sessionStorage.removeItem(key); }
        document.cookie = 'gp_ref=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
      } catch (e) {} },
    validateCode: function(code) {
      if (!hasConsent()) return Promise.resolve({ success: false, reason: 'consent_required' });
      return sendJson('/api/tracking/validate', { projectKey: projectKey, code: code }); },
    applyPromoCode: function(code, extra) {
      return captureCode(code, 'manual_promo', extra); },
    captureReferralCode: function(code, extra) {
      return captureCode(code, 'link', extra); },
    trackSignup: function(customerId, extra) {
      if (!hasConsent()) return Promise.resolve({ success: false, reason: 'consent_required' });
      var attr = readStorage();
      var urlCode = getUrlReferralCode();
      var payload = Object.assign({}, extra || {}, {
        customerId: customerId,
        visitorId: getVisitorId(),
        referralCode: attr && attr.source === 'link' ? attr.code : ((extra && extra.referralCode) || urlCode),
        manualPromoCode: attr && attr.source === 'manual_promo' ? attr.code : (extra && extra.manualPromoCode) });
      return sendJson('/api/v1/tracking/signup', payload); } };

  window.PartnerZee = sdkInstance;
  window.GrowPartner = sdkInstance;

  detectUrlReferral();
})(window, document);
`;

  return new Response(sdkSource, {
    status: 200,
    headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*', }, });
}
