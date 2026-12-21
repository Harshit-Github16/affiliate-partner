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
    throw err; }

  return json.data;
}
