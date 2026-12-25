// Kanakku "Night Candy" — funky, glowing, whimsical dashboard.

const { useState, useEffect, useRef, useCallback } = React;
const D = window.DASH;
const HU = D.HUES;

const money = (v, cents = false) =>
  '$' + Math.abs(v).toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0,
  });
const hue = (h) => ({ '--hs': HU[h].soft, '--hc': HU[h].c });

function useClickAway(onAway) {
  const ref = useRef(null);
  useEffect(() => {
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) onAway(); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, [onAway]);
  return ref;
}

function useCountUp(target, dur = 1200) {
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

/* ── Dock ────────────────────────────────────────────────────────────── */
const DOCK = [
  { icon: 'Home', tip: 'overview' },
  { icon: 'Receipt', tip: 'activity' },
  { icon: 'Wallet', tip: 'accounts' },
  { icon: 'TrendUp', tip: 'investing' },
  { icon: 'Target', tip: 'goals' },
];
function Dock({ active, setActive }) {
  return (
    <nav className="dock">
      <div className="logo">k</div>
      {DOCK.map((d, i) => (
        <div key={d.tip} className={'dbtn' + (active === i ? ' on' : '')}
          data-tip={d.tip} onClick={() => setActive(i)}>
          <Icon.Custom name={d.icon} size={18} />
        </div>
      ))}
      <hr />
      <div className="dbtn" data-tip="settings"><Icon.Custom name="Gear" size={18} /></div>
      <div className="ava" data-tip="maya iyer">MI</div>
    </nav>
  );
}

/* ── Topbar ──────────────────────────────────────────────────────────── */
function Top() {
  const [open, setOpen] = useState(false);
  const popRef = useClickAway(useCallback(() => setOpen(false), []));
  return (
    <header className="top">
      <div className="wordmark">kanakku<span className="star">✦</span></div>
      <label className="search">
        <Icon.Custom name="Search" size={15} />
        <input placeholder="find anything…" />
        <kbd>⌘K</kbd>
      </label>
      <div className="grow"></div>
      <button className="pill"><Icon.Custom name="Calendar" size={14} />november</button>
      <div style={{ position: 'relative' }} ref={popRef}>
        <button className="iconbtn" data-tip="what's new" onClick={() => setOpen((v) => !v)}>
          <Icon.Custom name="Bell" size={16} />
          <span className="dot"></span>
        </button>
        {open && (
          <div className="notif-pop">
            <h4>while you were out ✦</h4>
            {D.NOTIFS.map((n) => (
              <div key={n.t} className="notif" style={hue(n.h)}>
                <span className="nic"><Icon.Custom name={n.icon} size={15} /></span>
                <div>
                  <div className="nt">{n.t}</div>
                  <div className="ns">{n.s}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <button className="btn"><Icon.Custom name="Plus" size={15} sw={2.2} />add money thing</button>
    </header>
  );
}

/* ── Hero ────────────────────────────────────────────────────────────── */
function Hero() {
  const nw = useCountUp(84296);
  return (
    <section className="hero rise">
      <div>
        <div className="hey">hey <b>maya</b> — tuesday nov 25 · your money's in a great mood</div>
        <div className="big-num">${Math.round(nw).toLocaleString('en-US')}<span style={{ fontSize: '0.42em', opacity: 0.75 }}>.40</span></div>
        <div className="stickers">
          <span className="sticker" style={{ '--sc': HU.lime.c, '--si': HU.lime.ink, '--rot': '-2deg' }}>
            ↑ $5,084 this month
          </span>
          <span className="sticker" style={{ '--sc': HU.pink.c, '--si': HU.pink.ink, '--rot': '1.5deg' }}>
            best month all year
          </span>
        </div>
      </div>
      <div className="qa">
        {[
          { icon: 'Send', label: 'send', h: 'aqua' },
          { icon: 'Plus', label: 'top up', h: 'lime' },
          { icon: 'Receipt', label: 'scan', h: 'butter' },
        ].map((q) => (
          <button key={q.label} className="qact">
            <span className="bub" style={{ '--qb': HU[q.h].c, '--qi': HU[q.h].ink }}>
              <Icon.Custom name={q.icon} size={19} />
            </span>
            {q.label}
          </button>
        ))}
      </div>
    </section>
  );
}

/* ── Widgets ─────────────────────────────────────────────────────────── */
function NetWorthW({ accent }) {
  const [range, setRange] = useState('1y');
  const data = range === '6m' ? D.NETWORTH.slice(6) : D.NETWORTH;
  return (
    <section className="w s8 rise d1" style={{ '--wc': accent }}>
      <div className="whead">
        <div>
          <div className="wtitle">net worth, going up</div>
          <div className="wsub">4 accounts · refreshed 2 min ago</div>
        </div>
        <div className="seg">
          {['6m', '1y'].map((r) => (
            <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r}</button>
          ))}
        </div>
      </div>
      <GlowArea data={data} color={accent} key={range} id="nw" />
    </section>
  );
}

function AccountsW() {
  return (
    <section className="w r-alt s4 rise d2" style={{ '--wc': HU.aqua.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">the stash</div>
          <div className="wsub">4 places your money lives</div>
        </div>
        <button className="btn-ghost"><Icon.Custom name="Plus" size={12} />link</button>
      </div>
      {D.ACCOUNTS.map((a) => (
        <div key={a.name} className="arow" style={hue(a.h)}>
          <span className="aic"><Icon.Custom name={a.icon} size={16} /></span>
          <div className="am">
            <div className="an">{a.name}</div>
            <div className="ab">{a.sub}</div>
          </div>
          <div className="av">
            <div className="v">{a.v < 0 ? '−' : ''}{money(Math.abs(a.v), true)}</div>
            {a.d != null && <div className={'d ' + (a.d >= 0 ? 'up' : 'dn')}>{a.d >= 0 ? '↑' : '↓'} {Math.abs(a.d)}%</div>}
          </div>
        </div>
      ))}
      <div className="footchip">
        <Icon.Custom name="Calendar" size={14} />
        <span>next up: <b>rent</b> · dec 1</span>
        <span className="fv">$2,150</span>
      </div>
    </section>
  );
}

function Ticker() {
  const items = [...D.WINS, ...D.WINS];
  return (
    <div className="ticker rise d3">
      <div className="track">
        {items.map((wn, i) => (
          <span key={i} className="tk" style={{ '--tc': HU[wn.h].c }}>
            <i></i>{wn.t}
          </span>
        ))}
      </div>
    </div>
  );
}

function SpendW() {
  return (
    <section className="w r-big s4 rise d3" style={{ '--wc': HU.pink.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">where it went</div>
          <div className="wsub">november spending</div>
        </div>
      </div>
      <div className="dwrap">
        <CandyDonut items={D.CATEGORIES} hues={HU} />
        <div className="dlegend">
          {D.CATEGORIES.slice(0, 4).map((c) => (
            <span key={c.name} className="dpill" style={hue(c.h)}>
              <i></i>{c.name}<span className="dv">{money(c.v)}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function FlowW() {
  return (
    <section className="w s4 rise d4" style={{ '--wc': HU.lime.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">in vs. out</div>
          <div className="wsub">you keep 50¢ of every $1</div>
        </div>
      </div>
      <Lollipops data={D.CASHFLOW6} cIn={HU.lime.c} cOut={HU.coral.c} />
    </section>
  );
}

function BudgetsW() {
  return (
    <section className="w r-alt2 s4 rise d5" style={{ '--wc': HU.butter.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">the envelopes</div>
          <div className="wsub">resets in 5 days</div>
        </div>
      </div>
      {D.BUDGETS.map((b) => {
        const frac = b.spent / b.cap;
        return (
          <div key={b.name} className="bud" style={hue(frac > 1 ? 'coral' : b.h)}>
            <div className="row">
              <div className="left">
                <span className="bic"><Icon.Custom name={b.icon} size={14} /></span>
                <span className="name">{b.name}</span>
              </div>
              <span className="ratio"><b>{money(b.spent)}</b> / {money(b.cap)}</span>
            </div>
            <div className="candy">
              <div className="fill" style={{ width: Math.min(frac, 1) * 100 + '%' }}></div>
            </div>
            {frac > 1 && <div className="overnote">oops — {money(b.spent - b.cap)} over. happens to the best of us</div>}
          </div>
        );
      })}
    </section>
  );
}

function TxnsW() {
  return (
    <section className="w s7 rise d5" style={{ '--wc': HU.lav.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">latest moves</div>
          <div className="wsub">6 of 24 this month</div>
        </div>
        <button className="btn-ghost">see all</button>
      </div>
      {D.TRANSACTIONS.map((t) => (
        <div key={t.name + t.when} className="txn" style={hue(t.h)}>
          <span className="logo"><Icon.Custom name={t.icon} size={16} /></span>
          <div className="meta">
            <div className="name">{t.name}</div>
            <div className="when">{t.when}</div>
          </div>
          <span className="cat">{t.cat}</span>
          <div className={'amt' + (t.amount > 0 ? ' pos' : '')}>
            {t.amount > 0 ? '+' : '−'}{money(t.amount, true)}
          </div>
        </div>
      ))}
    </section>
  );
}

function GoalsW() {
  return (
    <section className="w s5 rise d6" style={{ '--wc': HU.aqua.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">dreams in progress</div>
          <div className="wsub">$13,640 tucked away</div>
        </div>
        <button className="btn-ghost"><Icon.Custom name="Plus" size={12} />new</button>
      </div>
      <div className="goals">
        {D.GOALS.map((g) => (
          <div key={g.name} className="gcard" style={{ ...hue(g.h), '--rot': g.rot + 'deg' }}>
            <GoalRing frac={g.saved / g.target} color={HU[g.h].c} />
            <div className="gm">
              <div className="gn">{g.name}</div>
              <div className="gs"><b>{money(g.saved)}</b> of {money(g.target)}</div>
            </div>
            <span className="eta">{g.eta}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function CardW() {
  const pct = D.CARD.balance / D.CARD.limit;
  return (
    <section className="w s5 rise d6" style={{ '--wc': HU.lav.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">the plastic</div>
          <div className="wsub">due dec 12 · autopay's got it</div>
        </div>
      </div>
      <div className="glossy">
        <div className="ctop">
          <span className="bank">juniper</span>
          <span className="net">VISA</span>
        </div>
        <div className="numb">{D.CARD.numb}</div>
        <div className="cbot">
          <span>{D.CARD.holder}</span>
          <span>{D.CARD.exp}</span>
        </div>
      </div>
      <div className="ccstats">
        <div className="ccrow"><span>balance right now</span><b>{money(D.CARD.balance, true)}</b></div>
        <div className="candy" style={{ '--hc': HU.lav.c }}>
          <div className="fill" style={{ width: pct * 100 + '%' }}></div>
        </div>
        <div className="ccrow" style={{ fontSize: 11.5 }}>
          <span>{Math.round(pct * 100)}% of {money(D.CARD.limit)} limit</span>
          <b style={{ color: HU.butter.c }}>{D.CARD.rewards.toLocaleString()} pts ✦</b>
        </div>
      </div>
    </section>
  );
}

function InvestW() {
  return (
    <section className="w r-alt s7 rise d7" style={{ '--wc': HU.aqua.c }}>
      <div className="whead">
        <div>
          <div className="wtitle">the long game</div>
          <div className="wsub">vanguard · $42,131</div>
        </div>
        <span className="chip up">↑ 3.4% this month</span>
      </div>
      <div style={{ margin: '4px 0 12px' }}>
        <GlowSpark vals={D.HOLD_SPARK} color={HU.aqua.c} id="inv" />
      </div>
      {D.HOLDINGS.map((h) => (
        <div key={h.t} className="hold">
          <span className="tick">{h.t}</span>
          <div className="hm"><div className="hn">{h.n}</div></div>
          <div className="hv">
            <div className="v">{money(h.v)}</div>
            <div className={'d ' + (h.d >= 0 ? 'up' : 'dn')}>{h.d >= 0 ? '↑' : '↓'} {Math.abs(h.d)}%</div>
          </div>
        </div>
      ))}
    </section>
  );
}

/* ── App ─────────────────────────────────────────────────────────────── */
const ACC_INK = { '#C8F55A': '#1A2205', '#FF8FD8': '#2A0B1F', '#5FE8CE': '#06201A', '#FFD86B': '#241A03' };

function App() {
  const [active, setActive] = useState(0);
  const [tweaks, setTweak] = useTweaks({
    accent: '#C8F55A',
    glow: 100,
    orbs: true,
  });

  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--acc', tweaks.accent);
    r.setProperty('--acc-ink', ACC_INK[tweaks.accent] || '#120E1A');
    r.setProperty('--glow', String(tweaks.glow / 100));
  }, [tweaks.accent, tweaks.glow]);

  useEffect(() => {
    document.body.classList.toggle('no-orbs', !tweaks.orbs);
  }, [tweaks.orbs]);

  return (
    <>
      <Dock active={active} setActive={setActive} />
      <div className="main" data-screen-label="Dashboard">
        <Top />
        <Hero />
        <div className="grid">
          <NetWorthW accent={tweaks.accent} />
          <AccountsW />
          <Ticker />
          <SpendW />
          <FlowW />
          <BudgetsW />
          <TxnsW />
          <GoalsW />
          <CardW />
          <InvestW />
        </div>
        <div className="signoff">
          <span className="sp">✦</span>
          <span>that's the whole picture — go be great</span>
          <span className="sp">✦</span>
        </div>
      </div>
      <TweaksPanel title="Tweaks">
        <TweakSection label="vibe">
          <TweakColor label="glow color" value={tweaks.accent}
            options={['#C8F55A', '#FF8FD8', '#5FE8CE', '#FFD86B']}
            onChange={(v) => setTweak('accent', v)} />
          <TweakSlider label="glow intensity" min={0} max={150} step={5} unit="%"
            value={tweaks.glow} onChange={(v) => setTweak('glow', v)} />
          <TweakToggle label="floating orbs" value={tweaks.orbs} onChange={(v) => setTweak('orbs', v)} />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
