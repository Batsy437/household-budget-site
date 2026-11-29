// data.js — seed data and the local store for Willow House Budget.
// All figures are realistic demo figures for one household in CNY.
// The store lives in localStorage, so the site works fully offline.

export const CATEGORIES = {
  income: [
    { id: 'salary', name: '工资 Salary', icon: '💼', color: '#2563eb' },
    { id: 'side', name: '副业 Side income', icon: '🧩', color: '#7c3aed' },
    { id: 'interest', name: '理财收益 Interest', icon: '📈', color: '#0891b2' },
    { id: 'other-in', name: '其他收入 Other', icon: '🎁', color: '#64748b' },
  ],
  expense: [
    { id: 'housing', name: '房租水电 Housing', icon: '🏠', color: '#dc2626' },
    { id: 'food', name: '买菜做饭 Groceries', icon: '🥬', color: '#16a34a' },
    { id: 'dining', name: '外出就餐 Dining out', icon: '🍜', color: '#ea580c' },
    { id: 'transport', name: '交通 Transport', icon: '🚇', color: '#0284c7' },
    { id: 'kids', name: '孩子 Kids', icon: '🧒', color: '#db2777' },
    { id: 'health', name: '医疗健康 Health', icon: '💊', color: '#0d9488' },
    { id: 'shopping', name: '购物 Shopping', icon: '🛍️', color: '#9333ea' },
    { id: 'entertain', name: '娱乐 Entertainment', icon: '🎬', color: '#ca8a04' },
    { id: 'other-out', name: '其他支出 Other', icon: '🧾', color: '#64748b' },
  ],
};

export function categoryOf(id) {
  for (const list of Object.values(CATEGORIES)) {
    const found = list.find((c) => c.id === id);
    if (found) return found;
  }
  return { id, name: id, icon: '•', color: '#64748b' };
}

// One household, November 2026. Income: two salaries + a weekend side job.
const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'income', category: 'salary', note: '11月工资 · 陈默', amount: 12500 },
  { id: 't02', date: '2026-11-01', type: 'income', category: 'salary', note: '11月工资 · 林晓', amount: 6000 },
  { id: 't03', date: '2026-11-01', type: 'expense', category: 'housing', note: '房租 11月', amount: 3800 },
  { id: 't04', date: '2026-11-02', type: 'expense', category: 'food', note: '盒马生鲜 · 一周菜', amount: 486 },
  { id: 't05', date: '2026-11-03', type: 'expense', category: 'transport', note: '地铁月卡充值', amount: 200 },
  { id: 't06', date: '2026-11-05', type: 'expense', category: 'kids', note: '幼儿园学费 11月', amount: 1800 },
  { id: 't07', date: '2026-11-06', type: 'expense', category: 'dining', note: '周末火锅 · 一家三口', amount: 328 },
  { id: 't08', date: '2026-11-07', type: 'income', category: 'side', note: '周末家教 2节课', amount: 600 },
  { id: 't09', date: '2026-11-08', type: 'expense', category: 'food', note: '菜市场 · 排骨水果', amount: 214 },
  { id: 't10', date: '2026-11-09', type: 'expense', category: 'shopping', note: '孩子冬装两件', amount: 459 },
  { id: 't11', date: '2026-11-10', type: 'expense', category: 'housing', note: '电费 + 燃气费', amount: 312 },
  { id: 't12', date: '2026-11-11', type: 'expense', category: 'shopping', note: '双11 · 纸巾洗衣液囤货', amount: 386 },
  { id: 't13', date: '2026-11-12', type: 'expense', category: 'health', note: '社区医院 · 感冒药', amount: 128 },
  { id: 't14', date: '2026-11-13', type: 'expense', category: 'dining', note: '同事聚餐 AA', amount: 96 },
  { id: 't15', date: '2026-11-14', type: 'income', category: 'side', note: '周末家教 2节课', amount: 600 },
  { id: 't16', date: '2026-11-15', type: 'expense', category: 'food', note: '山姆超市 · 月度采购', amount: 742 },
  { id: 't17', date: '2026-11-16', type: 'expense', category: 'transport', note: '加油 200元', amount: 200 },
  { id: 't18', date: '2026-11-17', type: 'expense', category: 'entertain', note: '电影票 2张 · 周末场', amount: 89 },
  { id: 't19', date: '2026-11-18', type: 'expense', category: 'kids', note: '绘本 + 乐高小颗粒', amount: 235 },
  { id: 't20', date: '2026-11-19', type: 'expense', category: 'food', note: '盒马生鲜 · 一周菜', amount: 468 },
  { id: 't21', date: '2026-11-20', type: 'expense', category: 'housing', note: '宽带费 11月', amount: 129 },
  { id: 't22', date: '2026-11-21', type: 'income', category: 'interest', note: '货币基金收益', amount: 214 },
  { id: 't23', date: '2026-11-22', type: 'expense', category: 'dining', note: '生日蛋糕 + 晚餐', amount: 268 },
  { id: 't24', date: '2026-11-23', type: 'expense', category: 'transport', note: '打车 · 雨天接孩子', amount: 64 },
  { id: 't25', date: '2026-11-24', type: 'expense', category: 'food', note: '菜市场 · 鸡蛋牛奶', amount: 176 },
  { id: 't26', date: '2026-11-25', type: 'expense', category: 'shopping', note: '洗发水 + 护手霜', amount: 158 },
  { id: 't27', date: '2026-11-26', type: 'expense', category: 'health', note: '牙科检查 · 孩子涂氟', amount: 180 },
  { id: 't28', date: '2026-11-27', type: 'expense', category: 'entertain', note: '视频会员年费续费', amount: 198 },
  // October, for the trend chart and month switching.
  { id: 't29', date: '2026-10-01', type: 'income', category: 'salary', note: '10月工资 · 陈默', amount: 12500 },
  { id: 't30', date: '2026-10-01', type: 'income', category: 'salary', note: '10月工资 · 林晓', amount: 6000 },
  { id: 't31', date: '2026-10-05', type: 'expense', category: 'housing', note: '房租 10月', amount: 3800 },
  { id: 't32', date: '2026-10-12', type: 'expense', category: 'food', note: '10月买菜合计', amount: 1980 },
  { id: 't33', date: '2026-10-15', type: 'expense', category: 'kids', note: '幼儿园学费 10月', amount: 1800 },
  { id: 't34', date: '2026-10-20', type: 'expense', category: 'dining', note: '10月外出就餐合计', amount: 860 },
  { id: 't35', date: '2026-10-25', type: 'expense', category: 'transport', note: '10月交通合计', amount: 420 },
  { id: 't36', date: '2026-10-28', type: 'expense', category: 'shopping', note: '10月购物合计', amount: 1240 },
  { id: 't37', date: '2026-09-01', type: 'income', category: 'salary', note: '9月工资合计', amount: 18500 },
  { id: 't38', date: '2026-09-10', type: 'expense', category: 'housing', note: '9月房租水电合计', amount: 4150 },
  { id: 't39', date: '2026-09-18', type: 'expense', category: 'food', note: '9月买菜合计', amount: 2100 },
  { id: 't40', date: '2026-09-25', type: 'expense', category: 'kids', note: '9月孩子开销合计', amount: 2300 },
  { id: 't41', date: '2026-08-01', type: 'income', category: 'salary', note: '8月工资合计', amount: 18500 },
  { id: 't42', date: '2026-08-10', type: 'expense', category: 'housing', note: '8月房租水电合计', amount: 4080 },
  { id: 't43', date: '2026-08-18', type: 'expense', category: 'food', note: '8月买菜合计', amount: 2240 },
  { id: 't44', date: '2026-08-25', type: 'expense', category: 'kids', note: '8月孩子开销合计', amount: 1950 },
  { id: 't45', date: '2026-07-01', type: 'income', category: 'salary', note: '7月工资合计', amount: 18500 },
  { id: 't46', date: '2026-07-10', type: 'expense', category: 'housing', note: '7月房租水电合计', amount: 4210 },
  { id: 't47', date: '2026-07-18', type: 'expense', category: 'food', note: '7月买菜合计', amount: 2380 },
  { id: 't48', date: '2026-07-25', type: 'expense', category: 'kids', note: '7月孩子开销合计', amount: 2100 },
  { id: 't49', date: '2026-06-01', type: 'income', category: 'salary', note: '6月工资合计', amount: 18500 },
  { id: 't50', date: '2026-06-10', type: 'expense', category: 'housing', note: '6月房租水电合计', amount: 3980 },
  { id: 't51', date: '2026-06-18', type: 'expense', category: 'food', note: '6月买菜合计', amount: 2010 },
  { id: 't52', date: '2026-06-25', type: 'expense', category: 'kids', note: '6月孩子开销合计', amount: 1880 },
];

const SEED_BUDGETS = [
  { category: 'housing', limit: 4500 },
  { category: 'food', limit: 2600 },
  { category: 'dining', limit: 900 },
  { category: 'transport', limit: 700 },
  { category: 'kids', limit: 2400 },
  { category: 'health', limit: 500 },
  { category: 'shopping', limit: 1200 },
  { category: 'entertain', limit: 400 },
];

const SEED_GOALS = [
  { id: 'g1', name: '孩子教育基金', icon: '🎓', target: 60000, saved: 32400, note: '每月存 2,000 · 2030 年上小学前攒够' },
  { id: 'g2', name: '家庭应急金', icon: '🛟', target: 30000, saved: 21800, note: '目标 6 个月基本开销 · 快达标了' },
  { id: 'g3', name: '明年春节旅行', icon: '✈️', target: 12000, saved: 5600, note: '去云南一周 · 每月存 1,500' },
];

const SEED_BILLS = [
  { id: 'b1', name: '房租', amount: 3800, day: 1, paid: true, note: '每月 1 号 · 房东王阿姨' },
  { id: 'b2', name: '幼儿园学费', amount: 1800, day: 5, paid: true, note: '每月 5 号前 · 阳光幼儿园' },
  { id: 'b3', name: '宽带费', amount: 129, day: 20, paid: true, note: '每月 20 号 · 1000M 宽带' },
  { id: 'b4', name: '水电燃气', amount: 320, day: 10, paid: false, note: '每月 10 号左右 · 按表计费' },
  { id: 'b5', name: '视频会员', amount: 198, day: 27, paid: true, note: '年费 · 已续到 2027 年' },
  { id: 'b6', name: '手机话费 ×2', amount: 178, day: 15, paid: false, note: '两部手机套餐合计' },
];

const SEED = {
  transactions: SEED_TRANSACTIONS,
  budgets: SEED_BUDGETS,
  goals: SEED_GOALS,
  bills: SEED_BILLS,
};

const KEY = 'willow-house-budget-v1';

export function loadStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // Corrupt storage: fall through to the seed data.
  }
  return structuredClone(SEED);
}

export function saveStore(store) {
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function resetStore() {
  const fresh = structuredClone(SEED);
  saveStore(fresh);
  return fresh;
}

export function monthKey(dateStr) {
  return dateStr.slice(0, 7); // '2026-11'
}

export function monthLabel(key) {
  const [y, m] = key.split('-');
  return `${y}年${Number(m)}月`;
}

export function monthTotals(store, key) {
  let income = 0;
  let expense = 0;
  for (const t of store.transactions) {
    if (monthKey(t.date) !== key) continue;
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

export function categoryTotals(store, key, type) {
  const totals = new Map();
  for (const t of store.transactions) {
    if (t.type !== type || monthKey(t.date) !== key) continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  return totals;
}

export function lastMonths(key, count) {
  const [y, m] = key.split('-').map(Number);
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

export function formatMoney(n) {
  return '¥' + Math.round(n).toLocaleString('en-US');
}

export function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}
