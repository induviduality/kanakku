// Kanakku v2 sample data — warm "morning paper" edition.

// Tint pairs used across icon chips, tags, rings.
const TINTS = {
  moss: { bg: 'rgba(78,115,88,0.13)',  fg: '#3C5B45', dot: '#4E7358' },
  gold: { bg: 'rgba(192,143,46,0.15)', fg: '#8A6614', dot: '#C08F2E' },
  terra:{ bg: 'rgba(188,91,68,0.13)',  fg: '#8F4230', dot: '#BC5B44' },
  plum: { bg: 'rgba(138,106,158,0.14)',fg: '#5F4275', dot: '#8A6A9E' },
  dusk: { bg: 'rgba(94,126,153,0.14)', fg: '#3D5A73', dot: '#5E7E99' },
  sand: { bg: 'rgba(160,140,106,0.16)',fg: '#6B5A3E', dot: '#A08C6A' },
};

const ACCOUNTS = [
  { name: 'Everyday Checking',  sub: 'First Horizon ·· 3021',  icon: 'Wallet',  v: 12450.20, d: 2.1,  c: 'moss' },
  { name: 'High-Yield Savings', sub: 'Marcus ·· 8847',         icon: 'Vault',   v: 31208.44, d: 0.8,  c: 'gold' },
  { name: 'Brokerage',          sub: 'Vanguard · taxable',     icon: 'TrendUp', v: 42130.90, d: 3.4,  c: 'dusk' },
  { name: 'Juniper Card',       sub: 'Credit ·· 4421',         icon: 'Card',    v: -1493.14, d: null, c: 'terra' },
];

// 12-month net worth, Dec → Nov
const NETWORTH = [
  ['Dec', 61420], ['Jan', 63050], ['Feb', 64210], ['Mar', 63140],
  ['Apr', 66020], ['May', 68390], ['Jun', 70140], ['Jul', 72880],
  ['Aug', 74630], ['Sep', 77210], ['Oct', 79212], ['Nov', 84296],
].map(([m, v]) => ({ m, v }));

// 6-month cashflow
const CASHFLOW6 = [
  { m: 'Jun', inc: 11250, exp: 6890 },
  { m: 'Jul', inc: 11800, exp: 7420 },
  { m: 'Aug', inc: 11800, exp: 6120 },
  { m: 'Sep', inc: 12100, exp: 6640 },
  { m: 'Oct', inc: 11820, exp: 5874 },
  { m: 'Nov', inc: 12480, exp: 6239 },
];

const CATEGORIES = [
  { name: 'Groceries',     v: 482, c: 'moss'  },
  { name: 'Dining out',    v: 318, c: 'terra' },
  { name: 'Transport',     v: 156, c: 'dusk'  },
  { name: 'Entertainment', v: 142, c: 'plum'  },
  { name: 'Subscriptions', v: 106, c: 'sand'  },
  { name: 'Utilities',     v:  86, c: 'gold'  },
];

const BUDGETS = [
  { name: 'Groceries',     icon: 'Cart',   spent: 482, cap: 700, c: 'moss'  },
  { name: 'Dining out',    icon: 'Coffee', spent: 318, cap: 350, c: 'terra' },
  { name: 'Transport',     icon: 'Bolt',   spent: 156, cap: 250, c: 'dusk'  },
  { name: 'Subscriptions', icon: 'Music',  spent:  84, cap: 100, c: 'sand'  },
  { name: 'Entertainment', icon: 'Film',   spent: 142, cap: 120, c: 'plum'  },
];

const CATC = {
  Groceries: 'moss', Dining: 'terra', Transport: 'dusk', Travel: 'dusk',
  Subscriptions: 'plum', Income: 'moss', Utilities: 'gold', Entertainment: 'plum',
};

const TRANSACTIONS = [
  { name: 'Whole Foods Market', cat: 'Groceries',     amount: -148.32, when: 'Today · 6:42 pm', status: 'cleared', icon: 'Cart'   },
  { name: 'Apple',              cat: 'Subscriptions', amount: -9.99,   when: 'Today · 9:01 am', status: 'cleared', icon: 'Phone'  },
  { name: 'Stripe — Payroll',   cat: 'Income',        amount: 6240.00, when: 'Yesterday',       status: 'cleared', icon: 'Bolt'   },
  { name: 'Uber',               cat: 'Transport',     amount: -22.40,  when: 'Yesterday',       status: 'cleared', icon: 'Bolt'   },
  { name: 'Spotify',            cat: 'Subscriptions', amount: -11.99,  when: 'Nov 22',          status: 'cleared', icon: 'Music'  },
  { name: 'Delta Air Lines',    cat: 'Travel',        amount: -482.10, when: 'Nov 21',          status: 'pending', icon: 'Plane'  },
  { name: 'Blue Bottle Coffee', cat: 'Dining',        amount: -7.25,   when: 'Nov 21',          status: 'cleared', icon: 'Coffee' },
  { name: 'Pacific Gas & Electric', cat: 'Utilities', amount: -86.40,  when: 'Nov 20',          status: 'cleared', icon: 'Home'   },
];

const GOALS = [
  { name: 'Iceland, next spring', icon: 'Plane',  saved: 3400, target: 5000,  c: 'dusk', eta: 'arriving 6 weeks early' },
  { name: 'Emergency fund',       icon: 'Shield', saved: 9600, target: 12000, c: 'moss', eta: 'right on pace' },
  { name: 'Fuji X100',            icon: 'Camera', saved: 640,  target: 1600,  c: 'gold', eta: 'by early March' },
];

const HOLDINGS = [
  { t: 'VTI',  n: 'Total Market ETF', v: 28410, d: 1.2  },
  { t: 'AAPL', n: 'Apple Inc.',       v: 8220,  d: -0.4 },
  { t: 'BND',  n: 'Total Bond ETF',   v: 5500,  d: 0.1  },
];
const HOLD_SPARK = [40, 42, 41, 44, 46, 45, 48, 47, 50, 52, 51, 54];

const CARD = {
  bank: 'Juniper', numb: '····  ····  ····  4421', holder: 'Maya Iyer', exp: '09/28',
  balance: 1493.14, limit: 8000, due: 'Dec 12', rewards: 12480,
};

const NEXT_BILL = { name: 'Rent', when: 'Dec 1', v: 2150 };

const NOTIFS = [
  { icon: 'Plane',   c: 'dusk', t: 'Delta charge is still pending', s: '$482.10 will post in 1–2 days.', w: '2h ago' },
  { icon: 'Sparkle', c: 'gold', t: 'Savings rate hit a 6-month high', s: '50% this month — up from 43% in May.', w: 'Yesterday' },
  { icon: 'Shield',  c: 'moss', t: 'Headspace looks safe to cancel', s: 'Unopened for 73 days · $12.99/mo.', w: '2d ago' },
];

const CTX_MENU = [
  { icon: 'Pencil', label: 'Edit details' },
  { icon: 'Tag',    label: 'Change category' },
  { icon: 'Repeat', label: 'Mark as recurring' },
  { icon: 'Eye',    label: 'Exclude from reports' },
];

window.DASH = {
  TINTS, ACCOUNTS, NETWORTH, CASHFLOW6, CATEGORIES, BUDGETS, CATC,
  TRANSACTIONS, GOALS, HOLDINGS, HOLD_SPARK, CARD, NEXT_BILL, NOTIFS, CTX_MENU,
};
