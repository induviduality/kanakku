// Main dashboard. Composes nav rail, topbar, hero metrics, chart, insights,
// transactions and budgets. Tweaks panel hangs off the bottom-right.

const { useState, useEffect, useRef, useMemo } = React;

// ── Animated number counter ────────────────────────────────────────────────
function useCount(target, { duration = 1400, isPct = false } = {}) {
  const [v, setV] = useState(0);
  const startTs = useRef(null);
  useEffect(() => {
    startTs.current = null;
    let raf;
    const step = (ts) => {
      if (!startTs.current) startTs.current = ts;
      const t = Math.min(1, (ts - startTs.current) / duration);
      // easeOutExpo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setV(target * eased);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

function formatMoney(n, decimals = 2) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return sign + abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ── Metric card ────────────────────────────────────────────────────────────
function MetricCard({ m, delay, accent }) {
  const v = useCount(m.value, { duration: 1400 + delay * 200 });
  const deltaPct = ((m.value - m.prev) / m.prev) * 100;
  const up = deltaPct >= 0;
  // For expense card, "up" is bad
  const goodIsDown = m.key === 'expense';
  const isGood = goodIsDown ? !up : up;

  // Build a sparkline shape that matches direction
  const spark = useMemo(() => {
    const base = m.key === 'expense'
      ? [6, 4, 7, 5, 8, 6, 9, 7, 11, 9, 13]
      : [4, 6, 5, 7, 8, 7, 9, 11, 10, 12, 14];
    return m.spark === 'down' ? [...base].reverse() : base;
  }, [m.key]);

  const Ic = window.Icon[m.icon];

  return (
    <div className={`card metric reveal-up d${delay+1}`}>
      <div className="lbl">
        <span className="ic"><Ic size={14} /></span>
        {m.label}
      </div>
      <div className="val">
        {!m.isPct && <span className="ccy">$</span>}
        {m.isPct ? v.toFixed(1) : formatMoney(v, m.key === 'savings' ? 1 : 2)}
        {m.isPct && <span className="ccy" style={{marginLeft:2}}>%</span>}
      </div>
      <div className="delta">
        <span className={`chip ${isGood ? 'up' : 'dn'}`}>
          {up ? <window.Icon.ArrowUp size={10} sw={2.4} /> : <window.Icon.ArrowDown size={10} sw={2.4} />}
          {Math.abs(deltaPct).toFixed(1)}%
        </span>
        <span>vs last month</span>
      </div>
      <div className="spark">
        <window.Spark values={spark} color={
          m.semantic === 'pos' ? '#22C55E' :
          m.semantic === 'neg' ? '#EF4444' : accent
        } />
      </div>
    </div>
  );
}

// ── Nav rail ───────────────────────────────────────────────────────────────
function Rail({ current, onNav }) {
  const items = [
    { id: 'home',    label: 'Dashboard',    icon: 'Grid' },
    { id: 'tx',      label: 'Transactions', icon: 'Wallet' },
    { id: 'budget',  label: 'Budgets',      icon: 'Target' },
    { id: 'reports', label: 'Reports',      icon: 'Reports' },
    { id: 'cards',   label: 'Cards',        icon: 'Card' },
    { id: 'goals',   label: 'Goals',        icon: 'Vault' },
  ];
  return (
    <div className="rail">
      <div className="brand" aria-label="Kanakku">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M5 4v16" stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round"/>
          <path d="M5 12 14 4M5 12l9 8" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="18" cy="6" r="1.6" fill="#DDD6FE"/>
        </svg>
      </div>
      {items.map((it) => {
        const Ic = window.Icon[it.icon];
        return (
          <div key={it.id}
               className={`navbtn ${current === it.id ? 'active' : ''}`}
               onClick={() => onNav(it.id)}>
            <Ic size={19} sw={1.7} />
            <span className="tip">{it.label}</span>
          </div>
        );
      })}
      <div className="spacer" />
      <div className="navbtn">
        <window.Icon.Cog size={19} sw={1.7} />
        <span className="tip">Settings</span>
      </div>
      <div className="avatar" title="Maya Iyer">MI</div>
    </div>
  );
}

// ── Top bar ────────────────────────────────────────────────────────────────
function TopBar({ range, onRange }) {
  return (
    <div className="topbar">
      <div className="crumb">
        <span>Personal</span>
        <window.Icon.Chevron size={12} sw={2} />
        <span className="here">Overview</span>
      </div>
      <div className="search">
        <window.Icon.Search size={15} />
        <input placeholder="Search merchants, categories, amounts…" />
        <kbd>⌘K</kbd>
      </div>
      <div className="stretch" />
      <button className="pill">
        <window.Icon.Calendar size={14} />
        {range}
        <window.Icon.ChevronDown size={12} sw={2} />
      </button>
      <button className="pill">
        <window.Icon.Filter size={14} />
        Filters
      </button>
      <button className="icon-btn" aria-label="Notifications">
        <window.Icon.Bell size={16} />
        <span className="dot" />
      </button>
      <button className="icon-btn" aria-label="Download">
        <window.Icon.Download size={16} />
      </button>
    </div>
  );
}

// ── Insights panel ─────────────────────────────────────────────────────────
function Insights() {
  return (
    <div className="panel reveal-up d6" style={{ display:'flex', flexDirection:'column' }}>
      <div className="panel-head">
        <div>
          <h3 style={{display:'flex',alignItems:'center',gap:8}}>
            <window.Icon.Sparkle size={15} stroke="#A78BFA" sw={1.8} />
            Insights
          </h3>
          <div className="sub">Auto-generated from your activity</div>
        </div>
        <button className="btn-ghost"><window.Icon.More size={14} /></button>
      </div>
      <div className="insight-list">
        {window.DASH.INSIGHTS.map((it, i) => {
          const Ic = window.Icon[it.icon];
          return (
            <div key={i} className="insight">
              <div className="head">
                <span className={`badge ${it.kind === 'warn' ? 'warn' : it.kind === 'pos' ? 'pos' : ''}`}>
                  <Ic size={13} sw={1.8} />
                </span>
                <div className="ttl">{it.title}</div>
              </div>
              <div className="body" dangerouslySetInnerHTML={{ __html: it.body }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Transactions list ──────────────────────────────────────────────────────
function Transactions() {
  return (
    <div className="panel reveal-up d7">
      <div className="panel-head">
        <div>
          <h3>Recent transactions</h3>
          <div className="sub">8 of 124 this month</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          <button className="btn-ghost">
            <window.Icon.Filter size={13} />
            Filter
          </button>
          <button className="btn-ghost">
            View all
            <window.Icon.ArrowUpRight size={13} />
          </button>
        </div>
      </div>
      <div className="txn-table">
        <div className="txn-head">
          <div>Merchant</div>
          <div>Date</div>
          <div>Status</div>
          <div style={{textAlign:'right'}}>Amount</div>
        </div>
        {window.DASH.TRANSACTIONS.map((t, i) => {
          const Ic = window.Icon[t.icon];
          const pos = t.amount > 0;
          return (
            <div className="txn" key={i}>
              <div className="merchant">
                <div className="logo" style={{ '--lg-a': t.c[0], '--lg-b': t.c[1] }}>
                  <Ic size={15} sw={1.8} />
                </div>
                <div className="meta">
                  <div className="name">{t.name}</div>
                  <div className="cat">{t.cat}</div>
                </div>
              </div>
              <div className="col">{t.when}</div>
              <div>
                <span className={`txn-status ${t.status}`}>
                  {t.status === 'cleared' ? 'Cleared' : 'Pending'}
                </span>
              </div>
              <div className={`amt ${pos ? 'pos' : 'neg'}`}>
                {pos ? '+' : '−'}${Math.abs(t.amount).toFixed(2)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Budgets ────────────────────────────────────────────────────────────────
function Budgets() {
  return (
    <div className="panel reveal-up d7">
      <div className="panel-head">
        <div>
          <h3>Budgets · November</h3>
          <div className="sub">$1,182 of $1,520 used</div>
        </div>
        <button className="btn-ghost">
          Manage
          <window.Icon.ArrowUpRight size={13} />
        </button>
      </div>
      <div>
        {window.DASH.BUDGETS.map((b) => {
          const Ic = window.Icon[b.icon];
          const r = (b.spent / b.cap) * 100;
          const cls = r >= 100 ? 'over' : r >= 85 ? 'near' : '';
          return (
            <div className="budget" key={b.name}>
              <div className="row">
                <div className="left">
                  <span className="ic"><Ic size={14} sw={1.8} /></span>
                  <span className="name">{b.name}</span>
                </div>
                <div className="ratio">
                  <b>${b.spent}</b>
                  <span style={{opacity:.6}}> / ${b.cap}</span>
                </div>
              </div>
              <div className="bar">
                <div className={`fill ${cls}`} style={{ width: Math.min(100, r) + '%' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Root App ───────────────────────────────────────────────────────────────
function App() {
  const [t, setTweak] = window.useTweaks(window.TWEAK_DEFAULTS);
  const [nav, setNav] = useState('home');
  const [range, setRange] = useState('Nov 1 – Nov 24');

  // Apply tweaks to CSS variables
  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty('--accent', t.accent);
    // Compute deep shade for accent (approximate)
    // We just darken via mixing — but to stay precise we'll handle preset palette
    const deepMap = {
      '#A78BFA': '#8B5CF6',
      '#22D3EE': '#06B6D4',
      '#34D399': '#10B981',
      '#F472B6': '#EC4899',
      '#FB923C': '#F97316',
    };
    r.style.setProperty('--accent-deep', deepMap[t.accent] || t.accent);

    document.getElementById('ambient').style.display = t.ambientGlow ? '' : 'none';
    document.getElementById('grain').style.display = t.grain ? '' : 'none';

    // density
    document.body.style.setProperty('--density-pad', t.density === 'compact' ? '14px' : t.density === 'comfy' ? '26px' : '20px');
  }, [t]);

  return (
    <div className="app">
      <Rail current={nav} onNav={setNav} />
      <div className="main">
        <TopBar range={range} onRange={setRange} />
        <div className="content">
          <div className="hero-head reveal-up d1">
            <div>
              <h1>Good evening, Maya.</h1>
              <div className="sub">Here's how November is shaping up — 6 days left in the cycle.</div>
            </div>
            <div style={{display:'flex',gap:10,alignItems:'center'}}>
              <div className="seg">
                {['Day','Week','Month','Year'].map((s, i) => (
                  <button key={s} className={i === 2 ? 'on' : ''}>{s}</button>
                ))}
              </div>
              <button className="btn-primary">
                <window.Icon.Plus size={13} sw={2.2} />
                Add transaction
              </button>
            </div>
          </div>

          <div className="metrics">
            {window.DASH.METRICS.map((m, i) => (
              <MetricCard key={m.key} m={m} delay={i} accent={t.accent} />
            ))}
          </div>

          <div className="analytics">
            <div className="panel reveal-up d5">
              <div className="panel-head">
                <div>
                  <h3>Cashflow</h3>
                  <div className="sub">Income vs spending · last 30 days</div>
                </div>
                <div className="seg">
                  {['30D','90D','YTD'].map((s, i) => (
                    <button key={s} className={i === 0 ? 'on' : ''}>{s}</button>
                  ))}
                </div>
              </div>
              <div className="legend" style={{marginBottom: 8}}>
                <span><i style={{ background: t.accent }} />Income</span>
                <span><i style={{ background: '#EF4444' }} />Expense</span>
              </div>
              <div className="hero-chart">
                <window.CashflowChart series={window.DASH.CASHFLOW} accent={t.accent} />
              </div>
            </div>

            <Insights />
          </div>

          <div className="lower">
            <Transactions />
            <Budgets />
          </div>
        </div>
      </div>

      <window.TweaksPanel title="Tweaks">
        <window.TweakSection label="Theme" />
        <window.TweakColor label="Accent" value={t.accent}
          options={['#A78BFA','#22D3EE','#34D399','#F472B6','#FB923C']}
          onChange={(v) => setTweak('accent', v)} />
        <window.TweakToggle label="Ambient glow" value={t.ambientGlow}
          onChange={(v) => setTweak('ambientGlow', v)} />
        <window.TweakToggle label="Animated grain" value={t.grain}
          onChange={(v) => setTweak('grain', v)} />
        <window.TweakSection label="Layout" />
        <window.TweakRadio label="Density" value={t.density}
          options={['compact','regular','comfy']}
          onChange={(v) => setTweak('density', v)} />
      </window.TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
