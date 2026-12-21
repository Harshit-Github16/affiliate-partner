export function formatCurrencyMinor(minor, currency = 'INR') {
  const major = Number(minor || 0) / 100;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2, }).format(major); } catch {
    return `${currency} ${major.toFixed(2)}`; }
}

export function formatCommission(type, value, currency = 'INR') {
  if (!type || value == null) return '—';
  if (type === 'percentage') {
    const pct = (Number(value) / 100).toFixed(2).replace(/\.00$/, '');
    return `${pct}%`; }
  return formatCurrencyMinor(value, currency);
}

export function formatDate(dateVal) {
  if (!dateVal) return '—';
  return new Date(dateVal).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric', });
}

export function formatDateTime(dateVal) {
  if (!dateVal) return '—';
  return new Date(dateVal).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit', });
}
