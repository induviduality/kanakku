// Sample data for the dashboard.

// Metrics row
const METRICS = [
  { key: 'balance',  label: 'Total Balance',  value: 84296.40, prev: 79212.10, icon: 'Wallet',  spark: 'up'  },
  { key: 'income',   label: 'Income (Nov)',   value: 12480.00, prev: 11820.00, icon: 'ArrowDown', spark: 'up',  semantic: 'pos' },
  { key: 'expense',  label: 'Spending (Nov)', value:  6238.92, prev:  5874.00, icon: 'ArrowUp',  spark: 'down', semantic: 'neg' },
  { key: 'savings',  label: 'Savings Rate',   value: 50.0, isPct:true, prev: 48.3, icon: 'TrendUp', spark: 'up' },
];

// 30-day cashflow series (income vs expense per day, current month)
// Hand-tuned shape so the chart reads cleanly.
const CASHFLOW = (() => {
  const days = 30;
  const today = new Date(2025, 10, 24); // Nov 24
  const out = [];
  // Pseudo-random but stable
  const seed = (i) => {
    const s = Math.sin(i * 9301 + 49297) * 233280;
    return s - Math.floor(s);
  };
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - (days - 1 - i));
    // Income spike near payday (1st, 15th)
    const dom = d.getDate();
    const payday = (dom === 1 || dom === 15) ? 1 : 0;
    const baseInc = 80 + seed(i) * 120;
    const inc = payday ? (3200 + seed(i) * 600) : baseInc;
    // Expense more variable
    const exp = 90 + seed(i + 99) * 360 + (i > 24 ? 120 : 0);
    out.push({ date: d, income: Math.round(inc), expense: Math.round(exp) });
  }
  return out;
})();

const TRANSACTIONS = [
  { name: 'Whole Foods Market',  cat: 'Groceries',   amount: -148.32, when: 'Today · 6:42 PM', status: 'cleared', icon: 'Cart',  c: ['#1F8A5B','#0F4D34'] },
  { name: 'Apple Inc.',          cat: 'Subscriptions', amount: -9.99,  when: 'Today · 9:01 AM', status: 'cleared', icon: 'Phone', c: ['#3B3F4A','#1B1E26'] },
  { name: 'Stripe — Payroll',    cat: 'Income',      amount: 6240.00, when: 'Yesterday',       status: 'cleared', icon: 'Bolt',  c: ['#7A5AE0','#3B2A8C'] },
  { name: 'Uber',                cat: 'Transport',   amount: -22.40,  when: 'Yesterday',       status: 'cleared', icon: 'Bolt',  c: ['#222428','#0E1014'] },
  { name: 'Spotify',             cat: 'Subscriptions', amount: -11.99, when: 'Nov 22',          status: 'cleared', icon: 'Music', c: ['#1F8A5B','#0F4D34'] },
  { name: 'Delta Air Lines',     cat: 'Travel',      amount: -482.10, when: 'Nov 21',          status: 'pending', icon: 'Plane', c: ['#5B7CDB','#1F3A8A'] },
  { name: 'Blue Bottle Coffee',  cat: 'Dining',      amount: -7.25,   when: 'Nov 21',          status: 'cleared', icon: 'Coffee',c: ['#7A4F2A','#3B2412'] },
  { name: 'Pacific Gas & Electric', cat: 'Utilities', amount: -86.40, when: 'Nov 20',          status: 'cleared', icon: 'Home',  c: ['#3B3F4A','#1B1E26'] },
];

const BUDGETS = [
  { name: 'Groceries',     icon: 'Cart',   spent: 482,  cap: 700,  c: ['#1F8A5B','#0F4D34'] },
  { name: 'Dining out',    icon: 'Coffee', spent: 318,  cap: 350,  c: ['#7A4F2A','#3B2412'] },
  { name: 'Transport',     icon: 'Bolt',   spent: 156,  cap: 250,  c: ['#3B3F4A','#1B1E26'] },
  { name: 'Subscriptions', icon: 'Music',  spent: 84,   cap: 100,  c: ['#7A5AE0','#3B2A8C'] },
  { name: 'Entertainment', icon: 'Film',   spent: 142,  cap: 120,  c: ['#5B7CDB','#1F3A8A'] },
];

const INSIGHTS = [
  {
    kind: 'warn', icon: 'Sparkle',
    title: 'Dining is trending 18% above your typical week',
    body: 'You\'ve spent <b>$148</b> on dining in the last 7 days vs your usual <b>$125</b>. Three orders were placed after 9pm.'
  },
  {
    kind: 'accent', icon: 'TrendUp',
    title: 'Your savings rate hit a 6-month high',
    body: '<b>50%</b> in November, up from <b>43%</b> in May. Keep this pace and you\'ll meet your "Iceland trip" goal <b>6 weeks early</b>.'
  },
  {
    kind: 'pos', icon: 'Shield',
    title: 'Recurring charge looks safe to cancel',
    body: 'You haven\'t opened <b>Headspace</b> ($12.99/mo) in 73 days. Cancel to save <b>$155.88/year</b>.'
  },
];

window.DASH = { METRICS, CASHFLOW, TRANSACTIONS, BUDGETS, INSIGHTS };
