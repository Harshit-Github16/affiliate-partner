export function toMinorUnits(majorAmount) {
  const num = Number(majorAmount);
  if (!Number.isFinite(num)) {
    throw new Error('Invalid monetary amount'); }
  return Math.round(num * 100);
}

export function fromMinorUnits(minorAmount) {
  const num = Number(minorAmount || 0);
  return num / 100;
}

export function formatMoney(minorAmount, currency = 'INR') {
  const major = fromMinorUnits(minorAmount);
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2, }).format(major); } catch {
    return `${currency} ${major.toFixed(2)}`; }
}

export function calculatePercentageMinor(amountMinor, basisPoints) {
  // basisPoints: 2000 = 20.00%, 10000 = 100.00%
  const amount = BigInt(Math.round(amountMinor));
  const bps = BigInt(Math.round(basisPoints));
  // Round half up
  const numerator = amount * bps + 5000n;
  return Number(numerator / 10000n);
}

export function formatCommissionValue(commissionType, commissionValue, currency = 'INR') {
  if (commissionType === 'percentage') {
    const pct = (Number(commissionValue || 0) / 100).toFixed(2).replace(/\.00$/, '');
    return `${pct}%`; }
  return formatMoney(commissionValue, currency);
}
