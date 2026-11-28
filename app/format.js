// Small formatting helpers, one job each: money, dates, percents, and
// safely showing text a household member typed into a form.

export function formatMoney(amount) {
  const sign = amount < 0 ? '−' : '';
  const value = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return sign + '$' + value;
}

export function formatMoneyShort(amount) {
  const sign = amount < 0 ? '−' : '';
  const value = Math.abs(amount).toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });
  return sign + '$' + value;
}

export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return names[month - 1] + ' ' + day + ', ' + year;
}

export function formatPercent(part, whole) {
  if (whole === 0) return '0%';
  return Math.round((part / whole) * 100) + '%';
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
