// Hand-drawn SVG charts: no library, no network. Each builder takes plain
// numbers and returns an SVG string the views drop into the page.

import { formatMoneyShort, formatPercent } from './format.js';

export function spendingBars(rows, maxAmount) {
  const lines = rows
    .map((row) => {
      const width = maxAmount > 0 ? Math.round((row.amount / maxAmount) * 100) : 0;
      return (
        '<div class="bar-row">' +
        '<span class="bar-label">' + row.label + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + width + '%;background:' + row.color + '"></span></span>' +
        '<span class="bar-value">' + formatMoneyShort(row.amount) + '</span>' +
        '</div>'
      );
    })
    .join('');
  return '<div class="bars">' + lines + '</div>';
}

export function shareDonut(parts) {
  const total = parts.reduce((sum, part) => sum + part.amount, 0);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const rings = parts
    .map((part) => {
      const share = total > 0 ? part.amount / total : 0;
      const dash = share * circumference;
      const ring =
        '<circle cx="80" cy="80" r="' + radius + '" fill="none" stroke="' + part.color + '" stroke-width="24" ' +
        'stroke-dasharray="' + dash.toFixed(1) + ' ' + (circumference - dash).toFixed(1) + '" ' +
        'stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 80 80)"></circle>';
      offset += dash;
      return ring;
    })
    .join('');
  const legend = parts
    .map(
      (part) =>
        '<li><span class="dot" style="background:' + part.color + '"></span>' + part.label +
        '<b>' + formatPercent(part.amount, total) + '</b></li>',
    )
    .join('');
  return (
    '<div class="donut-wrap"><svg class="donut" viewBox="0 0 160 160" role="img" aria-label="Share of spending by category">' +
    rings +
    '<text x="80" y="76" text-anchor="middle" class="donut-total">' + formatMoneyShort(total) + '</text>' +
    '<text x="80" y="96" text-anchor="middle" class="donut-caption">spent</text></svg>' +
    '<ul class="donut-legend">' + legend + '</ul></div>'
  );
}

export function budgetMeter(spent, cap, color) {
  const ratio = cap > 0 ? Math.min(spent / cap, 1) : 0;
  const over = cap > 0 && spent > cap;
  const width = Math.round(ratio * 100);
  return (
    '<span class="meter"><span class="meter-fill' + (over ? ' over' : '') + '" style="width:' + width + '%;background:' + color + '"></span></span>'
  );
}

export function goalMeter(saved, target, color) {
  const ratio = target > 0 ? Math.min(saved / target, 1) : 0;
  const width = Math.round(ratio * 100);
  return (
    '<span class="meter tall"><span class="meter-fill" style="width:' + width + '%;background:' + color + '"></span></span>'
  );
}
