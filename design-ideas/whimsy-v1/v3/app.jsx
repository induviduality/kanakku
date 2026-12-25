// Kanakku v2 — "Morning Paper" dashboard.
// Warm paper surfaces, Newsreader serif voice, moss/gold/terra accents.

const { useState, useEffect, useRef, useCallback } = React;
const D = window.DASH;

/* ── helpers ─────────────────────────────────────────────────────────── */
const money = (v, cents = false) =>
  '$' + Math.abs(v).toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0,
  });
const tint = (c) => ({ '--tint': D.TINTS[c].bg, '--tc': D.TINTS[c].fg });

/* ── journal flourishes ─────────────────────────────────────── */
const Squig = ({ w = 46 }) => (
  <svg width={w} height="8" viewBox="0 0 46 8" fill="none">
    <path d="M2 5C6 1 10 1 14 5s8 4 12 0 8-4 12 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none" />
  </svg>
);
const Underline = () => (
  <svg className="hand-underline" viewBox="0 0 110 10" preserveAspectRatio="none" fill="none">
    <path d="M3 7Q28 1.5 55 6T107 4.5" stroke="#C08F2E" strokeWidth="2.4" strokeLinecap="round" fill="none" />
  </svg>
);
function Kicker({ n, children }) {
  return (
    <div className="kicker">
      <span className="kn">{n}</span>
      <span className="kt">{children}</span>
      <span className="kline"></span>
      <Squig />
    </div>
  );
}
function Marginalia() {
  return (
    <div className="marginalia rise d8">
      <Icon.Custom name="Leaf" size={18} />
      <div className="mq">“Small amounts, kept faithfully, become large amounts.”</div>
      <div className="ms">The Kanakku principle</div>
    </div>
  );
}
function useCountUp(target, dur = 1100) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(target); return; }
    let raf; const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

function useClickAway(onAway) {
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onAway(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onAway]);
  return ref;
}

/* ── Sidebar ─────────────────────────────────────────────────────────── */
const NAV = [
  { icon: 'Home',    label: 'Overview' },
  { icon: 'Receipt', label: 'Transactions', count: 24 },
  { icon: 'Wallet',  label: 'Accounts' },
  { icon: 'TrendUp', label: 'Investing' },
  { icon: 'Target',  label: 'Goals' },
];
const NAV2 = [
  { icon: 'Repeat', label: 'Recurring' },
  { icon: 'Gear',   label: 'Settings' },
];

function Sidebar({ active, setActive }) {
  return (
    <aside className="side">
      <div className="wordmark">
        <div className="mark">k</div>
        <div className="name">kana<em>kku</em></div>
      </div>
      <nav>
        {NAV.map((it, i) => (
          <div key={it.label} className={'sitem' + (active === i ? ' on' : '')} onClick={() => setActive(i)}>
            <span className="sic"><Icon.Custom name={it.icon} /></span>
            {it.label}
            {it.count && <span className="count num">{it.count}</span>}
          </div>
        ))}
        <div className="navlbl">Manage</div>
        {NAV2.map((it) => (
          <div key={it.label} className="sitem">
            <span className="sic"><Icon.Custom name={it.icon} /></span>
            {it.label}
          </div>
        ))}
      </nav>
      <div className="grow"></div>
      <div className="season-note">
        <span className="leaf"><Icon.Custom name="Leaf" size={16} /></span>
        <div className="snt">November, so far</div>
        <div className="snb">You've kept <b style={{ fontWeight: 700 }}>50¢ of every dollar</b> earned this month. A personal best.</div>
      </div>
      <div className="me">
        <div className="avatar">MI</div>
        <div className="who">
          <div className="nm">Maya Iyer</div>
          <div className="pl">Household plan</div>
        </div>
      </div>
    </aside>
  );
}

/* ── Topbar ──────────────────────────────────────────────────────────── */
function Topbar() {
  const [notifOpen, setNotifOpen] = useState(false);
  const popRef = useClickAway(useCallback(() => setNotifOpen(false), []));
  return (
    <header className="topbar">
      <label className="search">
        <Icon.Custom name="Search" size={15} />
        <input placeholder="Search transactions, merchants, notes…" />
        <kbd>⌘K</kbd>
      </label>
      <div className="grow"></div>
      <button className="pill"><Icon.Custom name="Calendar" size={15} />November 2025<Icon.Custom name="Chevron" size={13} /></button>
      <div style={{ position: 'relative' }} ref={popRef}>
        <button className="iconbtn" data-tip="Notifications" onClick={() => setNotifOpen((v) => !v)}>
          <Icon.Custom name="Bell" size={16} />
          <span className="dot"></span>
        </button>
        {notifOpen && (
          <div className="notif-pop">
            <div className="nh">
              <h4>While you were away</h4>
              <button className="btn-ghost" style={{ height: 26, padding: '0 10px', fontSize: 11 }}>Clear all</button>
            </div>
            {D.NOTIFS.map((n) => (
              <div key={n.t} className="notif" style={tint(n.c)}>
                <span className="nic"><Icon.Custom name={n.icon} size={15} /></span>
                <div className="nb">
                  <div className="nt">{n.t}</div>
                  <div className="ns">{n.s}</div>
                  <div className="nw">{n.w}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <button className="btn"><Icon.Custom name="Plus" size={15} />Add transaction</button>
    </header>
  );
}

/* ── Greeting + daily note ───────────────────────────────────────────── */
function Greeting({ noteVisible, dismissNote }) {
  const [bye, setBye] = useState(false);
  const wave = () => { setBye(true); setTimeout(dismissNote, 380); };
  return (
    <>
      <div className="greet rise">
        <div>
          <h1><span className="sun"><Icon.Custom name="Sun" size={26} sw={1.7} /></span>Good morning, <em className="uword">Maya<Underline /></em>.</h1>
          <div className="sub">It's Tuesday, November 25 — <b>3 things</b> are worth a look today.</div>
        </div>
        <div className="qa">
          {[
            { icon: 'Send',    label: 'Send money',  c: 'dusk' },
            { icon: 'Plus',    label: 'Add account', c: 'moss' },
            { icon: 'Receipt', label: 'Scan receipt', c: 'gold' },
          ].map((q) => (
            <button key={q.label} className="qact" style={tint(q.c)}>
              <span className="qic"><Icon.Custom name={q.icon} size={14} /></span>
              {q.label}
            </button>
          ))}
        </div>
      </div>
      {noteVisible && (
        <div className={'daily-note rise d1' + (bye ? ' bye' : '')}>
          <span className="nic"><Icon.Custom name="Sparkle" size={18} /></span>
          <div className="txt">
            Dining out is running <b>21% cooler</b> than October — mostly fewer weekday lunches.
            At this pace you'll bank an extra <b>$86</b> by the 30th.
          </div>
          <button className="btn-ghost dismiss" onClick={wave}>Nice, dismiss</button>
        </div>
      )}
    </>
  );
}

/* ── Net worth hero card ─────────────────────────────────────────────── */
function NetWorthCard() {
  const [range, setRange] = useState('1Y');
  const data = range === '6M' ? D.NETWORTH.slice(6) : D.NETWORTH;
  const nw = useCountUp(84296);
  return (
    <section className="card card--plain networth s8 rise d2">
      <div className="chead">
        <div>
          <h3>Net worth</h3>
          <div className="csub">Across 4 linked accounts · updated 2 min ago</div>
        </div>
        <div className="tools">
          <div className="seg">
            {['6M', '1Y'].map((r) => (
              <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="big num">
        <span className="ccy">$</span>{Math.round(nw).toLocaleString('en-US')}<span className="cents">.40</span>
      </div>
      <div className="deltaline">
        <span className="chip up num"><Icon.Custom name="ArrowUp" size={11} sw={2} />$5,084 · 6.4%</span>
        <i>since October — your strongest month this year.</i>
      </div>
      <NetWorthChart data={data} key={range} annotate="a personal best" />
    </section>
  );
}

/* ── Accounts card ───────────────────────────────────────────────────── */
function AccountsCard() {
  return (
    <section className="card s4 rise d3">
      <div className="chead">
        <div>
          <h3>Accounts</h3>
          <div className="csub">4 connected</div>
        </div>
        <button className="btn-ghost"><Icon.Custom name="Plus" size={13} />Link</button>
      </div>
      {D.ACCOUNTS.map((a) => (
        <div key={a.name} className="acct" style={tint(a.c)}>
          <span className="aic"><Icon.Custom name={a.icon} size={16} /></span>
          <div className="am">
            <div className="an">{a.name}</div>
            <div className="ab">{a.sub}</div>
          </div>
          <div className="av">
            <div className="v num">{a.v < 0 ? '−' : ''}{money(Math.abs(a.v), true)}</div>
            {a.d != null && <div className={'d num ' + (a.d >= 0 ? 'up' : 'dn')}>{a.d >= 0 ? '↑' : '↓'} {Math.abs(a.d)}%</div>}
          </div>
        </div>
      ))}
      <hr className="stitch" />
      <div className="billrow">
        <Icon.Custom name="Calendar" size={14} />
        <span>Next: <b>{D.NEXT_BILL.name}</b> on {D.NEXT_BILL.when}</span>
        <span className="bv num">{money(D.NEXT_BILL.v)}</span>
      </div>
    </section>
  );
}

/* ── Cashflow card ───────────────────────────────────────────────────── */
function CashflowCard({ pos, neg }) {
  return (
    <section className="card s5 rise d4">
      <div className="chead">
        <div>
          <h3>Cash flow</h3>
          <div className="csub">Income vs. spending, last 6 months</div>
        </div>
        <div className="tools">
          <span className="tag" style={{ '--tagc': pos }}>In</span>
          <span className="tag" style={{ '--tagc': neg }}>Out</span>
        </div>
      </div>
      <CashflowBars data={D.CASHFLOW6} pos={pos} neg={neg} />
    </section>
  );
}

/* ── Spending donut card ─────────────────────────────────────────────── */
function SpendingCard() {
  const total = D.CATEGORIES.reduce((s, c) => s + c.v, 0);
  return (
    <section className="card card--warm s3 rise d5">
      <div className="chead">
        <div>
          <h3>Spending</h3>
          <div className="csub">November · {money(total)}</div>
        </div>
      </div>
      <div className="dnut-wrap">
        <Donut items={D.CATEGORIES} tints={D.TINTS} centerLabel="This month" />
        <div className="dnut-legend">
          {D.CATEGORIES.slice(0, 4).map((c) => (
            <div key={c.name} className="dl">
              <i style={{ background: D.TINTS[c.c].dot }}></i>
              <span className="n">{c.name}</span>
              <span className="v num">{money(c.v)}</span>
              <span className="p num">{Math.round((c.v / total) * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Budgets card ────────────────────────────────────────────────────── */
function BudgetsCard() {
  return (
    <section className="card card--stitch s4 rise d5">
      <div className="chead">
        <div>
          <h3>Budgets</h3>
          <div className="csub">5 envelopes · resets in 5 days</div>
        </div>
        <button className="btn-ghost">Edit</button>
      </div>
      {D.BUDGETS.map((b, bi) => {
        const frac = b.spent / b.cap;
        const cls = frac > 1 ? 'over' : frac > 0.82 ? 'near' : '';
        return (
          <div key={b.name} className="budget" style={tint(b.c)}>
            <div className="row">
              <div className="left">
                <span className="bic"><Icon.Custom name={b.icon} size={14} /></span>
                <span className="name">{b.name}</span>
              </div>
              <span className="ratio num"><b>{money(b.spent)}</b> / {money(b.cap)}</span>
            </div>
            <div className="bar">
              <div className={'fill ' + cls} style={{ width: Math.min(frac, 1) * 100 + '%', background: cls ? undefined : D.TINTS[b.c].dot, animationDelay: 0.15 + bi * 0.08 + 's' }}></div>
            </div>
            {frac > 1 && <div className="overnote num">{money(b.spent - b.cap)} over — {money(22)} left in Dining could cover it</div>}
          </div>
        );
      })}
    </section>
  );
}

/* ── Transactions card ───────────────────────────────────────────────── */
function TransactionsCard() {
  const [menu, setMenu] = useState(null); // {i, x, y}
  const wrapRef = useRef(null);
  const menuRef = useClickAway(useCallback(() => setMenu(null), []));

  const openMenu = (e, i) => {
    e.stopPropagation();
    const wr = wrapRef.current.getBoundingClientRect();
    const br = e.currentTarget.getBoundingClientRect();
    setMenu({ i, x: br.right - wr.left - 190, y: br.bottom - wr.top + 6 });
  };

  return (
    <section className="card card--ledger s8 rise d6" ref={wrapRef} style={{ position: 'relative' }}>
      <div className="chead">
        <div>
          <h3>Recent activity</h3>
          <div className="csub">8 of 24 this month</div>
        </div>
        <div className="tools">
          <button className="btn-ghost"><Icon.Custom name="Filter" size={13} />Filter</button>
          <button className="btn-ghost">See all</button>
        </div>
      </div>
      <div className="txn-head">
        <span>Merchant</span><span>Category</span><span style={{ textAlign: 'left' }}>Status</span>
        <span style={{ textAlign: 'right' }}>Amount</span><span></span>
      </div>
      {D.TRANSACTIONS.map((t, i) => {
        const c = D.CATC[t.cat] || 'sand';
        return (
          <div key={t.name + t.when} className="txn" style={tint(c)}>
            <div className="merchant">
              <span className="logo"><Icon.Custom name={t.icon} size={16} /></span>
              <div className="meta">
                <div className="name">{t.name}</div>
                <div className="when">{t.when}</div>
              </div>
            </div>
            <div><span className="tag" style={{ '--tagc': D.TINTS[c].dot }}>{t.cat}</span></div>
            <div className={'status' + (t.status === 'pending' ? ' pending' : '')}>
              {t.status === 'pending' ? 'Pending' : 'Cleared'}
            </div>
            <div className={'amt num' + (t.amount > 0 ? ' pos' : '')}>
              {t.amount > 0 ? '+' : '−'}{money(t.amount, true)}
            </div>
            <button className="more" onClick={(e) => openMenu(e, i)}><Icon.Custom name="Dots" size={15} /></button>
          </div>
        );
      })}
      {menu && (
        <div className="ctx" ref={menuRef} style={{ left: menu.x, top: menu.y }}>
          {D.CTX_MENU.map((m) => (
            <div key={m.label} className="ci" onClick={() => setMenu(null)}>
              <Icon.Custom name={m.icon} size={14} />{m.label}
            </div>
          ))}
          <hr />
          <div className="ci danger" onClick={() => setMenu(null)}>
            <Icon.Custom name="Close" size={14} />Hide transaction
          </div>
        </div>
      )}
    </section>
  );
}

/* ── Right rail: goals, card, holdings ───────────────────────────────── */
function GoalsCard() {
  return (
    <section className="card s4 rise d6">
      <div className="chead">
        <div>
          <h3>Saving toward</h3>
          <div className="csub">3 goals · $13,640 tucked away</div>
        </div>
        <button className="btn-ghost"><Icon.Custom name="Plus" size={13} />New</button>
      </div>
      {D.GOALS.map((g) => (
        <div key={g.name} className="goal" style={tint(g.c)}>
          <GoalRing frac={g.saved / g.target} color={D.TINTS[g.c].dot} />
          <div className="gm">
            <div className="gn">{g.name}</div>
            <div className="gs num"><b>{money(g.saved)}</b> of {money(g.target)}</div>
          </div>
          <div className="geta">{g.eta}</div>
        </div>
      ))}
    </section>
  );
}

function CardCard() {
  const pct = D.CARD.balance / D.CARD.limit;
  return (
    <section className="card s4 rise d7" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="chead">
        <div>
          <h3>Juniper card</h3>
          <div className="csub">Payment due {D.CARD.due}</div>
        </div>
        <span className="badge">Autopay on</span>
      </div>
      <div className="ccard" style={{ flex: 1 }}>
        <div className="ctop">
          <span className="bank">Juniper</span>
          <span className="net">VISA</span>
        </div>
        <div className="numb num">{D.CARD.numb}</div>
        <div className="cbot">
          <span>{D.CARD.holder}</span>
          <span className="num">{D.CARD.exp}</span>
        </div>
      </div>
      <div className="cc-meta">
        <div className="cc-row"><span>Current balance</span><b className="num">{money(D.CARD.balance, true)}</b></div>
        <div>
          <div className="bar" style={{ marginBottom: 6 }}>
            <div className="fill" style={{ width: pct * 100 + '%', background: '#C08F2E' }}></div>
          </div>
          <div className="cc-row" style={{ fontSize: 11.5 }}>
            <span className="num">{Math.round(pct * 100)}% of {money(D.CARD.limit)} limit</span>
            <span className="num">{D.CARD.rewards.toLocaleString()} pts</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function HoldingsCard() {
  return (
    <section className="card s4 rise d8">
      <div className="chead">
        <div>
          <h3>Investments</h3>
          <div className="csub">Vanguard · <span className="num">$42,131</span></div>
        </div>
        <span className="chip up num"><Icon.Custom name="ArrowUp" size={11} sw={2} />3.4%</span>
      </div>
      <div style={{ margin: '2px 0 10px' }}>
        <Sparkline vals={D.HOLD_SPARK} w={300} h={44} color="#5E7E99" />
      </div>
      {D.HOLDINGS.map((h) => (
        <div key={h.t} className="hold" style={tint('dusk')}>
          <span className="tick">{h.t}</span>
          <div className="hm">
            <div className="hn">{h.n}</div>
            <div className="hs">{h.t}</div>
          </div>
          <div className="hv">
            <div className="v num">{money(h.v)}</div>
            <div className={'d num ' + (h.d >= 0 ? 'up' : 'dn')}>{h.d >= 0 ? '↑' : '↓'} {Math.abs(h.d)}%</div>
          </div>
        </div>
      ))}
    </section>
  );
}

/* ── App ─────────────────────────────────────────────────────────────── */
function App() {
  const [active, setActive] = useState(0);
  const [noteVisible, setNoteVisible] = useState(true);
  const [tweaks, setTweak] = useTweaks({
    accent: '#4E7358',
    density: 22,
    flourish: true,
    showNote: true,
  });

  useEffect(() => {
    document.documentElement.style.setProperty('--pad', tweaks.density + 'px');
    document.documentElement.style.setProperty('--accent', tweaks.accent);
    const deep = { '#4E7358': '#3C5B45', '#5E7E99': '#41617D', '#8A6A9E': '#674C7D', '#BC5B44': '#96432F' }[tweaks.accent] || tweaks.accent;
    document.documentElement.style.setProperty('--accent-deep', deep);
  }, [tweaks.density, tweaks.accent]);

  useEffect(() => {
    document.body.classList.toggle('noflour', !tweaks.flourish);
  }, [tweaks.flourish]);

  const pos = '#4F7D5B', neg = '#BC5B44';

  return (
    <>
      <Sidebar active={active} setActive={setActive} />
      <div className="main">
        <Topbar />
        <div className="content" data-screen-label="Dashboard">
          <Greeting noteVisible={noteVisible && tweaks.showNote} dismissNote={() => setNoteVisible(false)} />
          <div className="grid">
            <NetWorthCard />
            <AccountsCard />
            <Kicker n="No. 01">Where it went</Kicker>
            <CashflowCard pos={pos} neg={neg} />
            <SpendingCard />
            <BudgetsCard />
            <Kicker n="No. 02">The ledger</Kicker>
            <TransactionsCard />
            <GoalsCard />
            <Kicker n="No. 03">Set aside, growing</Kicker>
            <CardCard />
            <HoldingsCard />
            <Marginalia />
          </div>
          <div className="signoff">
            <span className="fl"><Squig /></span>
            <span>that's everything for today. Go enjoy it.</span>
            <span className="fl"><Squig /></span>
          </div>
        </div>
      </div>
      <TweaksPanel title="Tweaks">
        <TweakSection label="Look">
          <TweakColor label="Accent" value={tweaks.accent} onChange={(v) => setTweak('accent', v)}
            options={['#4E7358', '#5E7E99', '#8A6A9E', '#BC5B44']} />
          <TweakSlider label="Card padding" min={16} max={30} step={1} value={tweaks.density}
            onChange={(v) => setTweak('density', v)} />
        </TweakSection>
        <TweakSection label="Content">
          <TweakToggle label="Daily note" value={tweaks.showNote} onChange={(v) => setTweak('showNote', v)} />
          <TweakToggle label="Flourishes" value={tweaks.flourish} onChange={(v) => setTweak('flourish', v)} />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
