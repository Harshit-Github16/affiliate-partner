function normalizeUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function getAppUrl() {
  return (
    normalizeUrl(process.env.APP_URL) ||
    normalizeUrl(process.env.NEXT_PUBLIC_APP_URL) ||
    'http://localhost:3000'
  );
}

export function getPublicAppUrl() {
  return (
    normalizeUrl(process.env.NEXT_PUBLIC_APP_URL) ||
    normalizeUrl(process.env.APP_URL) ||
    'https://affiliate-partner-six.vercel.app'
  );
}

export function getAppUrls() {
  const primary = getAppUrl();
  const publicUrl = getPublicAppUrl();
  if (!publicUrl || publicUrl === primary) return [primary];
  return [primary, publicUrl];
}
