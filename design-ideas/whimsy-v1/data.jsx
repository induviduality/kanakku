// Kanakku "night candy" edition — sample data.

// Hue system: every widget/row picks a hue; c = main, soft = tint bg, ink = dark text on hue.
const HUES = {
  lime:   { c: '#C8F55A', soft: 'rgba(200,245,90,0.13)',  ink: '#1A2205' },
  coral:  { c: '#FF6E5E', soft: 'rgba(255,110,94,0.13)',  ink: '#2A0D09' },
  lav:    { c: '#B79CFF', soft: 'rgba(183,156,255,0.14)', ink: '#191033' },
  aqua:   { c: '#5FE8CE', soft: 'rgba(95,232,206,0.13)',  ink: '#06201A' },
  butter: { c: '#FFD86B', soft: 'rgba(255,216,107,0.14)', ink: '#241A03' },
  pink:   { c: '#FF8FD8', soft: 'rgba(255,143,216,0.14)', ink: '#2A0B1F' },
};

const ACCOUNTS = [
  { name: 'Everyday checking', sub: 'First Horizon ·· 3021', icon: 'Wallet',  v: 12450.20, d: 2.1,  h: 'lime'   },
  { name: 'Big-sleep savings', sub: 'Marcus ·· 8847',        icon: 'Vault',   v: 31208.44, d: 0.8,  h: 'aqua'   },
  { name: 'Brokerage',         sub: 'Vanguard · taxable',    icon: 'TrendUp', v: 42130.90, d: 3.4,  h: 'lav'    },
  { name: 'Juniper card',      sub: 'Credit ·· 4421',        icon: 'Card',    v: -1493.14, d: null, h: 'coral'  },
];

const NETWORTH = [
  ['Dec', 61420], ['Jan', 63050], ['Feb', 64210], ['Mar', 63140],
  ['Apr', 66020], ['May', 68390], ['Jun', 70140], ['Jul', 72880],
  ['Aug', 74630], ['Sep', 77210], ['Oct', 79212], ['Nov', 84296],
].map(([m, v]) => ({ m, v }));

const CASHFLOW6 = [
  { m: 'Jun', inc: 11250, exp: 6890 },
  { m: 'Jul', inc: 11800, exp: 7420 },
  { m: 'Aug', inc: 11800, exp: 6120 },
  { m: 'Sep', inc: 12100, exp: 6640 },
  { m: 'Oct', inc: 11820, exp: 5874 },
  { m: 'Nov', inc: 12480, exp: 6239 },
];

const CATEGORIES = [
  { name: 'Groceries',  v: 482, h: 'lime'   },
  { name: 'Dining out', v: 318, h: 'coral'  },
  { name: 'Transport',  v: 156, h: 'aqua'   },
  { name: 'Fun stuff',  v: 142, h: 'pink'   },
  { name: 'Subs',       v: 106, h: 'lav'    },
  { name: 'Utilities',  v:  86, h: 'butter' },
];

const BUDGETS = [
  { name: 'Groceries',  icon: 'Cart',   spent: 482, cap: 700, h: 'lime'   },
  { name: 'Dining out', icon: 'Coffee', spent: 318, cap: 350, h: 'coral'  },
  { name: 'Transport',  icon: 'Bolt',   spent: 156, cap: 250, h: 'aqua'   },
  { name: 'Subs',       icon: 'Music',  spent:  84, cap: 100, h: 'lav'    },
  { name: 'Fun stuff',  icon: 'Film',   spent: 142, cap: 120, h: 'pink'   },
];

const TRANSACTIONS = [
  { name: 'Whole Foods',    cat: 'groceries', amount: -148.32, when: 'today, 6:42p',  icon: 'Cart',   h: 'lime'   },
  { name: 'Stripe payroll', cat: 'money in!', amount: 6240.00, when: 'yesterday',     icon: 'Bolt',   h: 'aqua'   },
  { name: 'Uber',           cat: 'transport', amount: -22.40,  when: 'yesterday',     icon: 'Bolt',   h: 'butter' },
  { name: 'Spotify',        cat: 'subs',      amount: -11.99,  when: 'nov 22',        icon: 'Music',  h: 'lav'    },
  { name: 'Delta Air',      cat: 'travel ✈',  amount: -482.10, when: 'nov 21 · pending', icon: 'Plane', h: 'pink' },
  { name: 'Blue Bottle',    cat: 'lil treat', amount: -7.25,   when: 'nov 21',        icon: 'Coffee', h: 'coral'  },
];

const GOALS = [
  { name: 'Iceland trip',   icon: 'Plane',  saved: 3400, target: 5000,  h: 'aqua',   rot: -1.6, eta: '6 weeks early!' },
  { name: 'Emergency fund', icon: 'Shield', saved: 9600, target: 12000, h: 'lime',   rot: 1.2,  eta: 'right on pace'  },
  { name: 'Fuji X100',      icon: 'Camera', saved: 640,  target: 1600,  h: 'butter', rot: -0.8, eta: 'by march'       },
];

const HOLDINGS = [
  { t: 'VTI',  n: 'Total Market ETF', v: 28410, d: 1.2  },
  { t: 'AAPL', n: 'Apple Inc.',       v: 8220,  d: -0.4 },
  { t: 'BND',  n: 'Total Bond ETF',   v: 5500,  d: 0.1  },
];
const HOLD_SPARK = [40, 42, 41, 44, 46, 45, 48, 47, 50, 52, 51, 54];

const CARD = {
  bank: 'juniper', numb: '····  ····  ····  4421', holder: 'MAYA IYER', exp: '09/28',
  balance: 1493.14, limit: 8000, due: 'Dec 12', rewards: 12480,
};

// Ticker of wins — celebratory, glanceable.
const WINS = [
  { h: 'lime',   t: 'savings rate hit 50% — a personal best' },
  { h: 'coral',  t: 'dining out down 21% vs october' },
  { h: 'aqua',   t: 'iceland fund is 68% there' },
  { h: 'butter', t: '12,480 card points ready to burn' },
  { h: 'lav',    t: 'headspace unused 73 days — cancel?' },
  { h: 'pink',   t: 'net worth up $5,084 this month' },
];

const NOTIFS = [
  { icon: 'Plane',   h: 'pink',   t: 'delta charge still pending', s: '$482.10 posts in 1–2 days' },
  { icon: 'Sparkle', h: 'lime',   t: 'you kept 50¢ of every $1',   s: 'best savings month all year' },
  { icon: 'Shield',  h: 'lav',    t: 'headspace looks cancelable', s: 'unopened 73 days · $12.99/mo' },
];

window.DASH = {
  HUES, ACCOUNTS, NETWORTH, CASHFLOW6, CATEGORIES, BUDGETS,
  TRANSACTIONS, GOALS, HOLDINGS, HOLD_SPARK, CARD, WINS, NOTIFS,
};
