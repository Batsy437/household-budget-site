// app.js — router and event wiring for Willow House Budget.
// Hash routes: #/ dashboard, #/transactions, #/budgets, #/goals, #/bills, #/reports.
// Every page is rendered from the local store; every control updates it.

import { CATEGORIES, formatMoney, loadStore, monthKey, resetStore, saveStore, uid } from './data.js';
import { viewBills, viewBudgets, viewDashboard, viewGoals, viewReports, viewTransactions } from './views.js';

const ROUTES = [
  { hash: '#/', label: '🏠 总览', render: viewDashboard },
  { hash: '#/transactions', label: '💳 明细', render: viewTransactions },
  { hash: '#/budgets', label: '🎯 预算', render: viewBudgets },
  { hash: '#/goals', label: '💰 目标', render: viewGoals },
  { hash: '#/bills', label: '🧾 账单', render: viewBills },
  { hash: '#/reports', label: '📈 报表', render: viewReports },
];

let store = loadStore();
const state = {
  month: '2026-11',
  q: '',
  filterCat: '',
  filterType: '',
  formType: 'expense',
  editing: null,
};

const app = document.getElementById('app');
const nav = document.getElementById('nav');

function currentRoute() {
  const hash = location.hash || '#/';
  return ROUTES.find((r) => r.hash === hash) ?? ROUTES[0];
}

function render() {
  const route = currentRoute();
  nav.innerHTML = ROUTES.map(
    (r) => `<a href="${r.hash}" class="${r.hash === route.hash ? 'active' : ''}">${r.label}</a>`,
  ).join('');
  app.innerHTML = route.render(store, state);
  wire(route.hash);
  document.getElementById('year').textContent = new Date().getFullYear();
}

function rerender(keepForm = false) {
  if (!keepForm) state.editing = null;
  saveStore(store);
  render();
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toCSV() {
  const head = '日期,类型,分类,备注,金额\n';
  const lines = [...store.transactions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [t.date, t.type === 'income' ? '收入' : '支出', t.category, `"${t.note.replace(/"/g, '""')}"`, t.amount].join(','));
  return head + lines.join('\n');
}

function wire(hash) {
  // Month switcher, present on most pages.
  const monthSelect = document.getElementById('month-select');
  if (monthSelect) {
    monthSelect.addEventListener('change', () => {
      state.month = monthSelect.value;
      state.editing = null;
      render();
    });
  }

  // Delete / edit / pay buttons, delegated from the page container.
  app.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!confirm('确定删除这笔记录吗？')) return;
      store.transactions = store.transactions.filter((t) => t.id !== b.dataset.del);
      rerender();
    }),
  );
  app.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      state.editing = store.transactions.find((t) => t.id === b.dataset.edit) ?? null;
      if (state.editing) state.formType = state.editing.type;
      render();
      document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }),
  );
  app.querySelectorAll('[data-pay]').forEach((b) =>
    b.addEventListener('click', () => {
      const bill = store.bills.find((x) => x.id === b.dataset.pay);
      if (!bill || bill.paid) return;
      bill.paid = true;
      store.transactions.push({
        id: uid('t'),
        date: `2026-11-${String(Math.min(28, bill.day)).padStart(2, '0')}`,
        type: 'expense',
        category: 'housing',
        note: `${bill.name} · 已付`,
        amount: bill.amount,
      });
      rerender();
    }),
  );
  app.querySelectorAll('[data-unpay]').forEach((b) =>
    b.addEventListener('click', () => {
      const bill = store.bills.find((x) => x.id === b.dataset.unpay);
      if (bill) bill.paid = false;
      rerender();
    }),
  );
  app.querySelectorAll('[data-add-save]').forEach((b) =>
    b.addEventListener('click', () => {
      const goal = store.goals.find((g) => g.id === b.dataset.addSave);
      if (!goal) return;
      goal.saved = Math.min(goal.target, goal.saved + Number(b.dataset.amt));
      rerender();
    }),
  );

  // Transaction form.
  const txForm = document.getElementById('tx-form');
  if (txForm) {
    const typeSel = document.getElementById('f-type');
    const catSel = document.getElementById('f-cat');
    typeSel.addEventListener('change', () => {
      state.formType = typeSel.value;
      const list = state.formType === 'income' ? CATEGORIES.income : CATEGORIES.expense;
      catSel.innerHTML = list.map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
    });
    document.getElementById('cancel-edit')?.addEventListener('click', () => {
      state.editing = null;
      render();
    });
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(txForm);
      const amount = Math.round(Number(fd.get('amount')) * 100) / 100;
      if (!amount || amount <= 0) {
        alert('金额要大于 0 哦');
        return;
      }
      const rec = {
        date: String(fd.get('date')),
        type: String(fd.get('type')),
        category: String(fd.get('category')),
        note: String(fd.get('note')).trim(),
        amount,
      };
      if (state.editing) {
        Object.assign(state.editing, rec);
      } else {
        store.transactions.push({ id: uid('t'), ...rec });
      }
      state.month = monthKey(rec.date);
      rerender();
    });
  }

  // Transactions filters.
  document.getElementById('q')?.addEventListener('input', (e) => {
    state.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const q = document.getElementById('q');
    q.focus();
    q.setSelectionRange(pos, pos);
  });
  document.getElementById('filter-cat')?.addEventListener('change', (e) => {
    state.filterCat = e.target.value;
    render();
  });
  document.getElementById('filter-type')?.addEventListener('change', (e) => {
    state.filterType = e.target.value;
    render();
  });

  // Budget limit editors.
  app.querySelectorAll('[data-limit]').forEach((input) =>
    input.addEventListener('change', () => {
      const b = store.budgets.find((x) => x.category === input.dataset.limit);
      const v = Math.max(0, Math.round(Number(input.value) || 0));
      if (b) b.limit = v;
      rerender(true);
    }),
  );

  // New savings goal.
  document.getElementById('goal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    store.goals.push({
      id: uid('g'),
      name: String(fd.get('name')).trim(),
      icon: '⭐',
      target: Math.max(100, Number(fd.get('target')) || 1000),
      saved: Math.max(0, Number(fd.get('saved')) || 0),
      note: '新建目标 · 每月记得存一点',
    });
    rerender();
  });

  // New recurring bill.
  document.getElementById('bill-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    store.bills.push({
      id: uid('b'),
      name: String(fd.get('name')).trim(),
      amount: Math.max(1, Number(fd.get('amount')) || 1),
      day: Math.min(28, Math.max(1, Number(fd.get('day')) || 1)),
      paid: false,
      note: '新建固定账单',
    });
    rerender();
  });

  // Reports: export / import / reset.
  document.getElementById('export-json')?.addEventListener('click', () => {
    download(`willow-budget-${state.month}.json`, JSON.stringify(store, null, 2), 'application/json');
    document.getElementById('io-msg').textContent = '✅ JSON 备份已下载，妥善保存。';
  });
  document.getElementById('export-csv')?.addEventListener('click', () => {
    download(`willow-budget-${state.month}.csv`, toCSV(), 'text/csv');
    document.getElementById('io-msg').textContent = '✅ CSV 明细已下载，可以用表格软件打开。';
  });
  document.getElementById('import-file')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) {
          throw new Error('bad file');
        }
        store = parsed;
        document.getElementById('io-msg').textContent = '✅ 导入成功，数据已恢复。';
        rerender();
      } catch {
        document.getElementById('io-msg').textContent = '❌ 这个文件不是 Willow House 的备份，导入失败。';
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('reset-data')?.addEventListener('click', () => {
    if (!confirm('确定要恢复成示例数据吗？现在记的内容会被替换掉。')) return;
    store = resetStore();
    state.month = '2026-11';
    rerender();
  });
}

window.addEventListener('hashchange', render);
render();
