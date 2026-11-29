// views.js — one render function per page of Willow House Budget.
// Every control on every page works: add / edit / delete transactions,
// budget limits, savings contributions, bill payments, search, export/import.

import {
  CATEGORIES,
  categoryOf,
  categoryTotals,
  formatMoney,
  lastMonths,
  monthKey,
  monthLabel,
  monthTotals,
  uid,
} from './data.js';
import { donutChart, monthBars, progressBar } from './charts.js';

export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function monthOptions(store, current) {
  const keys = [...new Set(store.transactions.map((t) => monthKey(t.date)))].sort().reverse();
  if (!keys.includes(current)) keys.unshift(current);
  return keys.map((k) => `<option value="${k}" ${k === current ? 'selected' : ''}>${monthLabel(k)}</option>`).join('');
}

function txRow(t, editable = true) {
  const cat = categoryOf(t.category);
  const sign = t.type === 'income' ? '+' : '−';
  const cls = t.type === 'income' ? 'in' : 'out';
  return `<tr>
    <td>${esc(t.date.slice(5))}</td>
    <td><span class="cat"><span class="cat-ic">${cat.icon}</span>${esc(cat.name)}</span></td>
    <td class="note">${esc(t.note)}</td>
    <td class="amt ${cls}">${sign}${formatMoney(t.amount)}</td>
    ${editable ? `<td class="row-actions"><button data-edit="${t.id}" title="编辑">✏️</button><button data-del="${t.id}" title="删除">🗑️</button></td>` : ''}
  </tr>`;
}

// ---- Dashboard ---------------------------------------------------------
export function viewDashboard(store, state) {
  const totals = monthTotals(store, state.month);
  const rate = totals.income > 0 ? Math.round(((totals.income - totals.expense) / totals.income) * 100) : 0;
  const spent = categoryTotals(store, state.month, 'expense');
  const entries = [...spent.entries()].map(([id, value]) => ({ id, value })).sort((a, b) => b.value - a.value);
  const months = lastMonths(state.month, 6).map((k) => {
    const t = monthTotals(store, k);
    return { key: k, label: monthLabel(k), income: t.income, expense: t.expense };
  });
  const recent = [...store.transactions]
    .filter((t) => monthKey(t.date) === state.month)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const budgetRows = store.budgets
    .map((b) => {
      const used = spent.get(b.category) ?? 0;
      const ratio = b.limit > 0 ? used / b.limit : 0;
      const cat = categoryOf(b.category);
      return `<li><span class="b-name">${cat.icon} ${esc(cat.name)}</span>${progressBar(ratio)}<span class="b-nums">${formatMoney(used)} / ${formatMoney(b.limit)}</span></li>`;
    })
    .join('');
  const unpaid = store.bills.filter((b) => !b.paid);
  const billRows = unpaid.length
    ? unpaid.map((b) => `<li><span>${esc(b.name)} · ${b.day}号</span><b>${formatMoney(b.amount)}</b><button class="mini" data-pay="${b.id}">标记已付</button></li>`).join('')
    : '<li class="ok">🎉 本月账单全部付清了</li>';
  const goalRows = store.goals
    .map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<li><span class="g-name">${g.icon} ${esc(g.name)}</span>${progressBar(g.saved / g.target, '#7c3aed')}<span class="b-nums">${formatMoney(g.saved)} / ${formatMoney(g.target)} · ${pct}%</span></li>`;
    })
    .join('');

  return `
  <section class="hero">
    <div>
      <h1>这个月，家里过得怎么样？</h1>
      <p class="sub">Willow House · 柳屋家庭记账 — 收入、支出、预算、目标，一页看清。</p>
    </div>
    <label class="month-pick">月份 <select id="month-select">${monthOptions(store, state.month)}</select></label>
  </section>

  <section class="cards">
    <article class="card income"><span class="k">本月收入 Income</span><b>${formatMoney(totals.income)}</b><span class="d">工资 + 副业 + 理财收益</span></article>
    <article class="card expense"><span class="k">本月支出 Expense</span><b>${formatMoney(totals.expense)}</b><span class="d">共 ${store.transactions.filter((t) => monthKey(t.date) === state.month && t.type === 'expense').length} 笔支出</span></article>
    <article class="card balance"><span class="k">本月结余 Balance</span><b>${formatMoney(totals.balance)}</b><span class="d">储蓄率 ${rate}% · ${rate >= 30 ? '攒钱很稳 👍' : rate >= 15 ? '继续加油 💪' : '这个月花得有点多 ⚠️'}</span></article>
    <article class="card goals"><span class="k">储蓄目标 Savings</span><b>${formatMoney(store.goals.reduce((s, g) => s + g.saved, 0))}</b><span class="d">3 个目标 · 距总额还差 ${formatMoney(store.goals.reduce((s, g) => s + (g.target - g.saved), 0))}</span></article>
  </section>

  <section class="grid-2">
    <article class="panel"><h2>💸 支出都花在哪了</h2>${donutChart(entries)}</article>
    <article class="panel"><h2>📊 近六个月收支</h2>${monthBars(months)}
      <p class="hint">11 月储蓄率 ${rate}%：收入 ${formatMoney(totals.income)} 里攒下了 ${formatMoney(totals.balance)}。</p></article>
  </section>

  <section class="grid-3">
    <article class="panel"><h2>🎯 预算执行 <a class="more" href="#/budgets">管理预算 →</a></h2><ul class="budget-list">${budgetRows}</ul></article>
    <article class="panel"><h2>💰 储蓄目标 <a class="more" href="#/goals">全部目标 →</a></h2><ul class="budget-list">${goalRows}</ul></article>
    <article class="panel"><h2>🧾 待付账单 <a class="more" href="#/bills">全部账单 →</a></h2><ul class="bill-list">${billRows}</ul></article>
  </section>

  <section class="panel"><h2>🕒 最近收支 <a class="more" href="#/transactions">全部明细 →</a></h2>
    <table class="tx"><thead><tr><th>日期</th><th>分类</th><th>备注</th><th>金额</th><th></th></tr></thead><tbody>${recent.map((t) => txRow(t)).join('')}</tbody></table>
  </section>`;
}

// ---- Transactions ------------------------------------------------------
function txForm(state) {
  const editing = state.editing ? state.editing : null;
  const cats = (state.formType === 'income' ? CATEGORIES.income : CATEGORIES.expense)
    .map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`)
    .join('');
  return `<form id="tx-form" class="form">
    <h2>${editing ? '✏️ 编辑这笔收支' : '➕ 记一笔'}</h2>
    <div class="form-row">
      <label>类型 <select name="type" id="f-type"><option value="expense" ${state.formType === 'expense' ? 'selected' : ''}>支出</option><option value="income" ${state.formType === 'income' ? 'selected' : ''}>收入</option></select></label>
      <label>日期 <input type="date" name="date" value="${editing ? editing.date : '2026-11-28'}" required></label>
      <label>金额 ¥ <input type="number" name="amount" min="0" step="0.01" value="${editing ? editing.amount : ''}" placeholder="0.00" required></label>
    </div>
    <div class="form-row">
      <label>分类 <select name="category" id="f-cat">${cats}</select></label>
      <label class="wide">备注 <input type="text" name="note" maxlength="40" value="${editing ? esc(editing.note) : ''}" placeholder="比如：超市买菜、工资到账…" required></label>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn primary">${editing ? '保存修改' : '记下来'}</button>
      ${editing ? '<button type="button" class="btn" id="cancel-edit">取消</button>' : ''}
    </div>
  </form>`;
}

export function viewTransactions(store, state) {
  const q = (state.q ?? '').toLowerCase();
  const rows = [...store.transactions]
    .filter((t) => monthKey(t.date) === state.month)
    .filter((t) => !state.filterCat || t.category === state.filterCat)
    .filter((t) => !state.filterType || t.type === state.filterType)
    .filter((t) => !q || t.note.toLowerCase().includes(q) || categoryOf(t.category).name.toLowerCase().includes(q))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const totals = monthTotals(store, state.month);
  const catOptions = [{ id: '', name: '全部分类' }, ...CATEGORIES.expense, ...CATEGORIES.income]
    .map((c) => `<option value="${c.id}" ${state.filterCat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`)
    .join('');
  return `
  <section class="page-head"><div><h1>💳 交易明细</h1><p class="sub">${monthLabel(state.month)} · 收入 ${formatMoney(totals.income)} · 支出 ${formatMoney(totals.expense)} · 结余 ${formatMoney(totals.balance)}</p></div>
  <label class="month-pick">月份 <select id="month-select">${monthOptions(store, state.month)}</select></label></section>
  ${txForm(state)}
  <section class="panel"><div class="filters">
    <input type="search" id="q" placeholder="🔍 搜索备注或分类…" value="${esc(state.q ?? '')}">
    <select id="filter-cat">${catOptions}</select>
    <select id="filter-type"><option value="" ${!state.filterType ? 'selected' : ''}>收入+支出</option><option value="income" ${state.filterType === 'income' ? 'selected' : ''}>只看收入</option><option value="expense" ${state.filterType === 'expense' ? 'selected' : ''}>只看支出</option></select>
    <span class="count">共 ${rows.length} 笔</span>
  </div>
  ${rows.length ? `<table class="tx"><thead><tr><th>日期</th><th>分类</th><th>备注</th><th>金额</th><th></th></tr></thead><tbody>${rows.map((t) => txRow(t)).join('')}</tbody></table>` : '<p class="empty">没有符合条件的记录，换个关键词试试，或记一笔新的。</p>'}
  </section>`;
}

// ---- Budgets -----------------------------------------------------------
export function viewBudgets(store, state) {
  const spent = categoryTotals(store, state.month, 'expense');
  const rows = store.budgets
    .map((b) => {
      const used = spent.get(b.category) ?? 0;
      const left = b.limit - used;
      const ratio = b.limit > 0 ? used / b.limit : 0;
      const cat = categoryOf(b.category);
      const verdict = ratio > 1 ? `<span class="warn">⚠️ 超支 ${formatMoney(-left)}</span>` : ratio > 0.85 ? `<span class="warn soft">快到上限了，还剩 ${formatMoney(left)}</span>` : `<span class="ok">还剩 ${formatMoney(left)}</span>`;
      return `<article class="budget-card">
        <header><span class="b-ic">${cat.icon}</span><div><h3>${esc(cat.name)}</h3><p>${monthLabel(state.month)}预算</p></div><b>${formatMoney(used)} / ${formatMoney(b.limit)}</b></header>
        ${progressBar(ratio)}
        <footer>${verdict}<label>每月上限 ¥ <input type="number" min="0" step="10" value="${b.limit}" data-limit="${b.category}"></label></footer>
      </article>`;
    })
    .join('');
  const totalLimit = store.budgets.reduce((s, b) => s + b.limit, 0);
  const totalUsed = [...spent.values()].reduce((s, v) => s + v, 0);
  return `
  <section class="page-head"><div><h1>🎯 月度预算</h1><p class="sub">${monthLabel(state.month)} · 预算总额 ${formatMoney(totalLimit)} · 已花 ${formatMoney(totalUsed)} · 剩余 ${formatMoney(totalLimit - totalUsed)}</p></div>
  <label class="month-pick">月份 <select id="month-select">${monthOptions(store, state.month)}</select></label></section>
  <p class="tip">💡 上限改完自动保存。进度条超过 85% 变橙色、超支变红色，帮你一眼看到哪类快花超了。</p>
  <section class="budget-grid">${rows}</section>`;
}

// ---- Goals -------------------------------------------------------------
export function viewGoals(store, state) {
  const totalSaved = store.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = store.goals.reduce((s, g) => s + g.target, 0);
  const cards = store.goals
    .map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<article class="goal-card">
        <header><span class="b-ic">${g.icon}</span><div><h3>${esc(g.name)}</h3><p>${esc(g.note)}</p></div></header>
        ${progressBar(g.saved / g.target, '#7c3aed')}
        <p class="g-nums"><b>${formatMoney(g.saved)}</b> / ${formatMoney(g.target)} · ${pct}% · 还差 ${formatMoney(g.target - g.saved)}</p>
        <div class="goal-actions">
          <button class="mini" data-add-save="${g.id}" data-amt="500">+ ¥500</button>
          <button class="mini" data-add-save="${g.id}" data-amt="1000">+ ¥1,000</button>
          <button class="mini" data-add-save="${g.id}" data-amt="2000">+ ¥2,000</button>
        </div>
      </article>`;
    })
    .join('');
  return `
  <section class="page-head"><div><h1>💰 储蓄目标</h1><p class="sub">已存 ${formatMoney(totalSaved)} / 目标 ${formatMoney(totalTarget)} · 完成 ${Math.round((totalSaved / totalTarget) * 100)}%</p></div></section>
  <section class="goal-grid">${cards}</section>
  <section class="panel"><h2>➕ 新建一个目标</h2>
    <form id="goal-form" class="form"><div class="form-row">
      <label class="wide">目标名字 <input type="text" name="name" maxlength="20" placeholder="比如：换一台新冰箱" required></label>
      <label>目标金额 ¥ <input type="number" name="target" min="100" step="100" placeholder="10000" required></label>
      <label>已存 ¥ <input type="number" name="saved" min="0" step="100" value="0"></label>
    </div><div class="form-actions"><button class="btn primary" type="submit">创建目标</button></div></form>
  </section>`;
}

// ---- Bills -------------------------------------------------------------
export function viewBills(store, state) {
  const total = store.bills.reduce((s, b) => s + b.amount, 0);
  const paid = store.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const rows = [...store.bills]
    .sort((a, b) => a.day - b.day)
    .map(
      (b) => `<tr>
      <td><b>${esc(b.name)}</b><br><span class="muted">${esc(b.note)}</span></td>
      <td>每月 ${b.day} 号</td><td class="amt">${formatMoney(b.amount)}</td>
      <td>${b.paid ? '<span class="tag paid">✅ 已付</span>' : '<span class="tag due">⏳ 待付</span>'}</td>
      <td>${b.paid ? `<button class="mini" data-unpay="${b.id}">改回待付</button>` : `<button class="mini primary" data-pay="${b.id}">标记已付</button>`}</td>
    </tr>`,
    )
    .join('');
  return `
  <section class="page-head"><div><h1>🧾 固定账单</h1><p class="sub">每月固定支出 ${formatMoney(total)} · 已付 ${formatMoney(paid)} · 待付 ${formatMoney(total - paid)}</p></div></section>
  <section class="panel"><table class="tx"><thead><tr><th>账单</th><th>扣费日</th><th>金额</th><th>状态</th><th></th></tr></thead><tbody>${rows}</tbody></table>
  <p class="hint">点「标记已付」会记一笔同样的支出到交易明细里，账单和流水永远对得上。</p></section>
  <section class="panel"><h2>➕ 加一笔固定账单</h2>
    <form id="bill-form" class="form"><div class="form-row">
      <label class="wide">账单名字 <input type="text" name="name" maxlength="20" placeholder="比如：物业费" required></label>
      <label>金额 ¥ <input type="number" name="amount" min="1" step="1" placeholder="300" required></label>
      <label>每月几号 <input type="number" name="day" min="1" max="28" value="1" required></label>
    </div><div class="form-actions"><button class="btn primary" type="submit">添加账单</button></div></form>
  </section>`;
}

// ---- Reports -----------------------------------------------------------
export function viewReports(store, state) {
  const months = lastMonths(state.month, 6).map((k) => {
    const t = monthTotals(store, k);
    return { key: k, label: monthLabel(k), income: t.income, expense: t.expense };
  });
  const spent = categoryTotals(store, state.month, 'expense');
  const entries = [...spent.entries()].map(([id, value]) => ({ id, value })).sort((a, b) => b.value - a.value);
  const totalExp = entries.reduce((s, e) => s + e.value, 0) || 1;
  const catRows = entries
    .map((e) => `<tr><td>${categoryOf(e.id).icon} ${esc(categoryOf(e.id).name)}</td><td class="amt">${formatMoney(e.value)}</td><td class="amt">${Math.round((e.value / totalExp) * 100)}%</td></tr>`)
    .join('');
  const monthRows = months
    .map((m) => `<tr><td>${esc(m.label)}</td><td class="amt in">+${formatMoney(m.income)}</td><td class="amt out">−${formatMoney(m.expense)}</td><td class="amt"><b>${formatMoney(m.income - m.expense)}</b></td></tr>`)
    .join('');
  return `
  <section class="page-head"><div><h1>📈 月度报表</h1><p class="sub">${monthLabel(state.month)}支出分类与近六个月趋势 · 数据全部来自你记的每一笔</p></div>
  <label class="month-pick">月份 <select id="month-select">${monthOptions(store, state.month)}</select></label></section>
  <section class="grid-2">
    <article class="panel"><h2>近六个月收支趋势</h2>${monthBars(months)}</article>
    <article class="panel"><h2>${monthLabel(state.month)}支出占比</h2>${donutChart(entries, 190)}</article>
  </section>
  <section class="grid-2">
    <article class="panel"><h2>分类明细</h2><table class="tx"><thead><tr><th>分类</th><th>金额</th><th>占比</th></tr></thead><tbody>${catRows}</tbody></table></article>
    <article class="panel"><h2>六个月结余</h2><table class="tx"><thead><tr><th>月份</th><th>收入</th><th>支出</th><th>结余</th></tr></thead><tbody>${monthRows}</tbody></table></article>
  </section>
  <section class="panel"><h2>💾 导出 / 导入 / 重置</h2>
    <p class="hint">所有数据只存在你这台设备的浏览器里（localStorage），不上传到任何地方。导出可以备份，导入可以恢复。</p>
    <div class="form-actions">
      <button class="btn primary" id="export-json">导出 JSON 备份</button>
      <button class="btn" id="export-csv">导出 CSV 明细</button>
      <label class="btn">导入 JSON 备份 <input type="file" id="import-file" accept=".json,application/json" hidden></label>
      <button class="btn danger" id="reset-data">恢复示例数据</button>
    </div>
    <p class="hint" id="io-msg"></p>
  </section>`;
}

export { uid };
