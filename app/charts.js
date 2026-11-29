// charts.js — small SVG charts drawn with no library and no network.
// Used by the dashboard (donut + monthly bars) and the reports page.

import { categoryOf, formatMoney } from './data.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Donut of spending by category. `entries` is [{id, value}] sorted desc.
export function donutChart(entries, size = 220) {
  const total = entries.reduce((s, e) => s + e.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 30;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const e of entries) {
    const frac = e.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    if (frac <= 0) continue;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    const color = categoryOf(e.id).color;
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${color}"><title>${esc(categoryOf(e.id).name)} ${formatMoney(e.value)}</title></path>`;
  }
  const legend = entries
    .map(
      (e) =>
        `<li><span class="dot" style="background:${categoryOf(e.id).color}"></span>${esc(categoryOf(e.id).name)}<b>${formatMoney(e.value)}</b><span class="pct">${Math.round((e.value / total) * 100)}%</span></li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="支出分类占比">${paths}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${formatMoney(total)}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">本月总支出</text></svg><ul class="legend">${legend}</ul></div>`;
}

// Grouped bars: income vs expense per month. `months` is [{key, label, income, expense}].
export function monthBars(months, width = 560, height = 220) {
  const max = Math.max(...months.flatMap((m) => [m.income, m.expense]), 1);
  const padL = 8;
  const padB = 26;
  const padT = 12;
  const slot = (width - padL * 2) / months.length;
  const barW = Math.min(26, slot / 3);
  const scale = (v) => ((height - padB - padT) * v) / max;
  let bars = '';
  months.forEach((m, i) => {
    const x = padL + i * slot + slot / 2;
    const ih = scale(m.income);
    const eh = scale(m.expense);
    bars += `<rect x="${(x - barW - 3).toFixed(1)}" y="${(height - padB - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="4" fill="#2563eb"><title>${esc(m.label)} 收入 ${formatMoney(m.income)}</title></rect>`;
    bars += `<rect x="${(x + 3).toFixed(1)}" y="${(height - padB - eh).toFixed(1)}" width="${barW}" height="${eh.toFixed(1)}" rx="4" fill="#f59e0b"><title>${esc(m.label)} 支出 ${formatMoney(m.expense)}</title></rect>`;
    bars += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${esc(m.label.replace('年', '/').replace('月', ''))}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="bars" role="img" aria-label="近六个月收支对比">${bars}</svg>
  <p class="chart-key"><span><i style="background:#2563eb"></i>收入 Income</span><span><i style="background:#f59e0b"></i>支出 Expense</span></p>`;
}

// Horizontal progress bar, 0..1, with a colour that turns red past the limit.
export function progressBar(ratio, color = '#16a34a') {
  const pct = Math.min(100, Math.round(ratio * 100));
  const c = ratio > 1 ? '#dc2626' : ratio > 0.85 ? '#ea580c' : color;
  return `<div class="bar"><div class="bar-fill" style="width:${pct}%;background:${c}"></div></div>`;
}
