export async function apiRequest(url, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  const res = await fetch(url, {
    method,
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers, },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}), });

  const json = await res.json().catch(() => ({
    success: false,
    message: 'Invalid server response',
    data: null, }));

  if (!res.ok || !json.success) {
    const err = new Error(json.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = json.data;
    if (typeof window !== 'undefined' && !url.startsWith('/api/auth/') && (res.status === 401 || (res.status === 403 && json.message === 'Access denied for your role'))) {
      window.dispatchEvent(new Event('gp:auth-stale'));
    }
    throw err; }

  return json.data;
}

export function shouldRetryQuery(failureCount, error) {
  if (error?.status >= 400 && error?.status < 500) return false;
  return failureCount < 2;
}

export function notifyAuthChanged() {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem('gp_auth_changed', `${Date.now()}-${Math.random()}`); } catch { /* Storage can be disabled. */ }
}
