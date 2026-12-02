export const getId = (obj) => {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj._id || obj.id || '';
};

export const formatNum = (val) => {
  const num = Number(val || 0);
  return Number.isFinite(num) ? num.toLocaleString('en-IN') : '0';
};

export const formatCurrency = (val) => {
  const num = Number(val || 0);
  return `₹${Number.isFinite(num) ? num.toLocaleString('en-IN') : '0'}`;
};

export const formatDate = (val) => {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const calcPercent = (achieved, target) => {
  const t = Number(target || 0);
  const a = Number(achieved || 0);
  if (t <= 0) return 0;
  return Math.min(100, Math.round((a / t) * 100));
};

export const extractError = (err, fallback = 'Request failed. Please try again.') =>
  err?.extractedMessage || err?.response?.data?.message || err?.message || fallback;
