export const runtime = 'nodejs';

export async function GET(req) {
  const origin = new URL(req.url).origin;

  const sdkSource = `(function(window, document) { 'use strict';
  if (window.GrowPartner && window.GrowPartner.__initialized) return;

  var scriptEl = document.currentScript || document.querySelector('script[data-project-key]');
  var projectKey = scriptEl ? scriptEl.getAttribute('data-project-key') : '';
  var apiBase = (scriptEl && scriptEl.getAttribute('data-api-base')) || '${origin}';
  var STORAGE_KEY = 'gp_attribution_v1';
  var VISITOR_KEY = 'gp_visitor_id_v1';

  function hasConsent() {
    if (typeof window.GrowPartnerConsent === 'boolean') return window.GrowPartnerConsent;
    return true; }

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

  function sendJson(path, body) {
    return fetch(apiBase + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Project-Key': projectKey },
      body: JSON.stringify(body),
      keepalive: true }).then(function(r) { return r.json(); }); }

  function captureCode(code, source, extra) {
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
      var code = params.get('ref') || params.get('gp_ref') || params.get('referral');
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

  window.GrowPartner = {
    __initialized: true,
    version: '1.0.0',
    getAttribution: function() { return readStorage(); },
    getVisitorId: getVisitorId,
    validateCode: function(code) {
      return sendJson('/api/tracking/validate', { projectKey: projectKey, code: code }); },
    applyPromoCode: function(code, extra) {
      return captureCode(code, 'manual_promo', extra); },
    captureReferralCode: function(code, extra) {
      return captureCode(code, 'link', extra); },
    trackSignup: function(customerId, extra) {
      var attr = readStorage();
      var urlCode = getUrlReferralCode();
      var payload = Object.assign({}, extra || {}, {
        customerId: customerId,
        visitorId: getVisitorId(),
        referralCode: attr && attr.source === 'link' ? attr.code : ((extra && extra.referralCode) || urlCode),
        manualPromoCode: attr && attr.source === 'manual_promo' ? attr.code : (extra && extra.manualPromoCode) });
      return sendJson('/api/v1/tracking/signup', payload); } };

  detectUrlReferral();
})(window, document);
`;

  return new Response(sdkSource, {
    status: 200,
    headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*', }, });
}
