// 09–11 · selection, meters, status
const { useState, useEffect } = React;

const ACCTS = [
  ['Everyday checking', 'First Horizon ·· 3021', 'Wallet', 'lime'],
  ['Big-sleep savings', 'Marcus ·· 8847', 'Vault', 'aqua'],
  ['Juniper card', 'Credit ·· 4421', 'Card', 'coral'],
];
const CATS2 = [['groceries', 'Cart', 'lime'], ['dining', 'Coffee', 'coral'], ['transport', 'Bolt', 'aqua'], ['fun', 'Film', 'pink'], ['subs', 'Music', 'lav'], ['bills', 'Sun', 'butter']];

function SecSelection() {
  const [sw, setSw] = useState({ a: true, b: false });
  const [checks, setChecks] = useState(['b']);
  const [acct, setAcct] = useState(0);
  const [cat, setCat] = useState('groceries');
  const [tab, setTab] = useState('all');
  const all = checks.length === 3, some = checks.length > 0 && !all;
  return (
    <Sec id="selection" n="09" title="selection" sub="Toggles blob when they turn on — the knob morphs from circle to squircle, the check-box goes organic. It is a two-frame joke that never gets old at 60fps.">
      <Sub t="switches & boxes" />
      <div className="g4">
        <Demo cap="switch" cls="tight">
          <div className="colx" style={{ gap: 14 }}>
            <div className="rowx" style={{ justifyContent: 'space-between' }}><span style={{ fontSize: 12.5, fontWeight: 600 }}>round up spare change</span><span className={'sw' + (sw.a ? ' on' : '')} onClick={() => setSw({ ...sw, a: !sw.a })}><i></i></span></div>
            <div className="rowx" style={{ justifyContent: 'space-between' }}><span style={{ fontSize: 12.5, fontWeight: 600 }}>weekly digest</span><span className={'sw' + (sw.b ? ' on' : '')} onClick={() => setSw({ ...sw, b: !sw.b })}><i></i></span></div>
            <div className="rowx" style={{ justifyContent: 'space-between', opacity: .55 }}><span style={{ fontSize: 12.5, fontWeight: 600 }}>share with partner</span><span className="sw off"><i></i></span></div>
          </div>
        </Demo>
        <Demo cap="checkbox" cls="tight">
          <div className="colx" style={{ gap: 12 }}>
            <label className="rowx" style={{ gap: 10, cursor: 'pointer' }} onClick={() => setChecks(all ? [] : ['a', 'b', 'c'])}>
              <span className={'cbx ' + (all ? 'on' : some ? 'mixed' : '')}>{all ? I('Check', 13, { sw: 3 }) : some ? <i style={{ width: 9, height: 2.5, borderRadius: 2, background: 'currentColor', display: 'block' }}></i> : null}</span>
              <span style={{ fontSize: 12.5, fontWeight: 700 }}>select all</span>
            </label>
            {['a', 'b', 'c'].map((k, i) => (
              <label key={k} className="rowx" style={{ gap: 10, cursor: 'pointer' }} onClick={() => setChecks(checks.includes(k) ? checks.filter((x) => x !== k) : [...checks, k])}>
                <span className={'cbx' + (checks.includes(k) ? ' on' : '')}>{checks.includes(k) && I('Check', 13, { sw: 3 })}</span>
                <span style={{ fontSize: 12.5 }}>{['Whole Foods', 'Uber', 'Spotify'][i]}</span>
              </label>
            ))}
          </div>
        </Demo>
        <Demo cap="radio · picker rows" cls="tight">
          {ACCTS.map((a, i) => (
            <div key={a[0]} className="pickrow" style={hue(a[3])} onClick={() => setAcct(i)}>
              <span className={'rad' + (acct === i ? ' on' : '')}><i></i></span>
              <span className="glyph sm">{I(a[2], 14)}</span>
              <div className="pm"><div className="pn">{a[0]}</div><div className="ps">{a[1]}</div></div>
            </div>
          ))}
        </Demo>
        <Demo cap="bulk bar" cls="tight">
          <div className="rowx" style={{ justifyContent: 'space-between', padding: '10px 12px', borderRadius: 16, background: 'color-mix(in srgb,var(--acc) 14%,transparent)' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--acc)' }}>{checks.length} selected</span>
            <div className="rowx g8"><button className="btn-ghost">{I('Tag', 12)}categorize</button><button className="btn-ghost">{I('Close', 12)}</button></div>
          </div>
          <div className="specs" style={{ marginTop: 12 }}>appears when ≥1 row is checked</div>
        </Demo>
      </div>

      <Sub t="category picker" note="the tile grid — every expense form uses it" />
      <Demo>
        <div className="g6">
          {CATS2.map(([c, ic, h]) => (
            <button key={c} className={'tilepick' + (cat === c ? ' on' : '')} style={hue(h)} onClick={() => setCat(c)}>
              <span className="glyph" style={{ background: cat === c ? H[h].c : H[h].soft, color: cat === c ? H[h].ink : H[h].c }}>{I(ic, 18)}</span>{c}
            </button>
          ))}
        </div>
      </Demo>

      <Sub t="tabs" note="page-level switching · seg is widget-level" />
      <Demo>
        <div className="tabs">
          {[['all', 24], ['expenses', 19], ['income', 3], ['transfers', 2]].map(([t, n]) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}<span className="ct">{n}</span></button>
          ))}
        </div>
      </Demo>
    </Sec>
  );
}

const HEAT = [12, 0, 44, 8, 90, 30, 6, 0, 18, 62, 25, 4, 78, 40, 10, 0, 33, 55, 7, 96, 20, 15, 48, 0, 28, 70, 12, 5];

function SecMeters() {
  const [p, setP] = useState(0);
  useEffect(() => { const t = setTimeout(() => setP(1), 300); return () => clearTimeout(t); }, []);
  return (
    <Sec id="meters" n="10" title="progress & meters" sub="Four ways to show “how far along”. Bars for budgets, rings for goals, segments for streaks, heat for habits. All of them glow at the fill and animate up from zero on first paint.">
      <Sub t="candy bar" note=".candy — the budget workhorse" />
      <div className="g2">
        <Demo cap="states">
          <div className="colx" style={{ gap: 18 }}>
            {[['groceries', 482, 700, 'lime'], ['dining out', 318, 350, 'coral'], ['fun stuff', 142, 120, 'pink']].map(([n, s, c, h]) => {
              const f = s / c;
              return (
                <div key={n} className="bud" style={{ ...hue(f > 1 ? 'coral' : h), padding: 0, borderTop: 0 }}>
                  <div className="row"><div className="left"><span className="bic">{I('Cart', 14)}</span><span className="name">{n}</span></div><span className="ratio"><b>{mm(s)}</b> / {mm(c)}</span></div>
                  <div className="candy"><div className="fill" style={{ width: Math.min(f, 1) * 100 + '%' }}></div></div>
                  {f > 1 && <div className="overnote">oops — {mm(s - c)} over. happens to the best of us</div>}
                </div>
              );
            })}
          </div>
        </Demo>
        <Demo cap="sizes & flavors">
          <div className="colx" style={{ gap: 16 }}>
            <div><div className="lb" style={{ marginBottom: 7 }}>thin · .pbar — upload, sync</div><div className="pbar"><i style={{ width: '62%' }}></i></div></div>
            <div><div className="lb" style={{ marginBottom: 7 }}>standard · .candy 10px</div><div className="candy" style={hue('aqua')}><div className="fill" style={{ width: '68%' }}></div></div></div>
            <div><div className="lb" style={{ marginBottom: 7 }}>with pace marker</div>
              <div className="candy" style={{ ...hue('butter'), position: 'relative', overflow: 'visible' }}>
                <div className="fill" style={{ width: '54%' }}></div>
                <div style={{ position: 'absolute', left: '60%', top: -5, bottom: -5, width: 2, borderRadius: 2, background: 'rgba(255,255,255,.45)' }}></div>
              </div>
              <div className="specs" style={{ marginTop: 7 }}>marker = where you should be on day 18 of 30</div></div>
          </div>
        </Demo>
      </div>

      <Sub t="rings, segments, heat" />
      <div className="g3">
        <Demo cap="goal ring">
          <div className="rowx g20">
            {[['aqua', .68], ['lime', .8], ['butter', .4], ['coral', 1]].map(([h, f]) => (
              <Item key={h} lb={Math.round(f * 100) + '%'}><GoalRing frac={p ? f : 0} color={H[h].c} size={54} /></Item>
            ))}
          </div>
          <div className="specs" style={{ marginTop: 12 }}>dotted track · glowing arc · % in the middle</div>
        </Demo>
        <Demo cap="segments">
          <div className="colx" style={{ gap: 16 }}>
            <div><div className="lb" style={{ marginBottom: 7 }}>6-week saving streak</div>
              <div className="segbar" style={hue('lime')}>{[1, 1, 1, 1, 1, 1, 0, 0].map((f, i) => <i key={i} className={f ? 'f' : ''}></i>)}</div></div>
            <div><div className="lb" style={{ marginBottom: 7 }}>envelopes funded 4 / 6</div>
              <div className="segbar" style={hue('lav')}>{[1, 1, 1, 1, 0, 0].map((f, i) => <i key={i} className={f ? 'f' : ''}></i>)}</div></div>
          </div>
        </Demo>
        <Demo cap="spend heat · 4 weeks">
          <div className="heat" style={hue('coral')}>{HEAT.map((l, i) => <i key={i} style={{ '--l': l }} title={'$' + l * 3}></i>)}</div>
          <div className="rowx g8" style={{ marginTop: 11, justifyContent: 'space-between' }}><span className="lb">mon</span><span className="lb">quiet → loud</span><span className="lb">sun</span></div>
        </Demo>
      </div>
      <Toks list={['candy 10px · radius 999', 'fill = gradient 65% → 100% hue', 'glow 14px × --glow', 'over 100% → hue swaps to coral']} />
    </Sec>
  );
}

function SecStatus() {
  const [toast, setToast] = useState(true);
  return (
    <Sec id="status" n="11" title="status & feedback" sub="The product talks like a friend who is good with money. Warnings never scold — a blown budget gets a shrug, not a red alarm.">
      <Sub t="banners" note="inline, dismissible, hue-coded" />
      <div className="g2">
        <Demo cap="informational / helpful">
          <div className="colx">
            <div className="banner" style={hue('lav')}><span className="glyph sm">{I('Shield', 15)}</span><div><div className="bt">headspace looks cancelable</div><div className="bs">unopened 73 days · $12.99/mo. want us to remind you thursday?</div></div><button className="bx">{I('Close', 14)}</button></div>
            <div className="banner" style={hue('lime')}><span className="glyph sm">{I('Sparkle', 15)}</span><div><div className="bt">you kept 50¢ of every $1</div><div className="bs">best savings month all year — that's $5,084 tucked away.</div></div></div>
          </div>
        </Demo>
        <Demo cap="attention / trouble">
          <div className="colx">
            <div className="banner" style={hue('butter')}><span className="glyph sm">{I('Bell', 15)}</span><div><div className="bt">fun stuff is $22 over</div><div className="bs">5 days left in the cycle. move $22 from groceries?</div><div className="rowx g8" style={{ marginTop: 10 }}><button className="btn sm hued" style={hue('butter')}>move it</button><button className="btn-ghost">not now</button></div></div></div>
            <div className="banner" style={hue('coral')}><span className="glyph sm">{I('Bolt', 15)}</span><div><div className="bt">first horizon needs a re-login</div><div className="bs">balances are 3 days stale.</div></div><button className="bx">{I('Close', 14)}</button></div>
          </div>
        </Demo>
      </div>

      <Sub t="toasts & tooltips" />
      <div className="g3">
        <Demo cap="toast + undo">
          <div className="colx">
            {toast && <div className="toast"><span className="glyph sm" style={hue('lime')}>{I('Check', 15, { sw: 2.4 })}</span><div><div className="tt2">expense saved</div><div className="ts">$148.32 · groceries</div></div><button className="linkish" style={{ marginLeft: 'auto' }} onClick={() => setToast(false)}>undo</button></div>}
            <div className="toast"><span className="spin" style={{ color: 'var(--lav)' }}></span><div><div className="tt2">syncing marcus…</div><div className="ts">this takes about 20 seconds</div></div></div>
            {!toast && <button className="btn-ghost" onClick={() => setToast(true)}>{I('Repeat', 12)}show again</button>}
          </div>
        </Demo>
        <Demo cap="tooltip · [data-tip]">
          <div className="rowx g20" style={{ paddingLeft: 60, paddingTop: 6 }}>
            <span data-tip="activity" className="glyph" style={hue('lav')}>{I('Receipt', 17)}</span>
            <span className="specs">hover · appears to the right, 12px out</span>
          </div>
        </Demo>
        <Demo cap="chart tooltip · .tt">
          <div style={{ position: 'relative', height: 96, ...hue('lav') }}>
            <div className="tt show" style={{ left: '48%', top: 78, '--wc': H.lav.c }}>
              <div className="tdate">nov · net worth</div>
              <div className="tln"><span className="l"><i style={{ background: H.lime.c }} />total</span><span className="v">$84,296</span></div>
              <div className="tln"><span className="l"><i style={{ background: H.pink.c }} />moved</span><span className="v">+$5,084</span></div>
            </div>
          </div>
        </Demo>
      </div>

      <Sub t="empty states" note="always dashed, always with a way out" />
      <div className="g3">
        <Demo cls="plain"><div className="empty" style={hue('aqua')}><span className="glyph xl">{I('Receipt', 28)}</span><div className="et">nothing spent today</div><div className="es">either you're being very good or the bank is being very slow.</div><button className="btn sm">{I('Plus', 13, { sw: 2.2 })}add one manually</button></div></Demo>
        <Demo cls="plain"><div className="empty" style={hue('butter')}><span className="glyph xl">{I('Target', 28)}</span><div className="et">no goals yet</div><div className="es">name something you want. we'll do the math and nag you gently.</div><button className="btn sm" style={hue('butter')}>{I('Plus', 13, { sw: 2.2 })}start a goal</button></div></Demo>
        <Demo cls="plain"><div className="empty" style={hue('coral')}><span className="glyph xl">{I('Search', 28)}</span><div className="et">no matches for “aribnb”</div><div className="es">try airbnb, or clear a filter or two.</div><button className="btn-ghost lg">clear filters</button></div></Demo>
      </div>

      <Sub t="loading" note="skeletons mirror the shape they replace" />
      <div className="g3">
        <Demo cap="row skeleton">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rowx" style={{ gap: 13, padding: '11px 0' }}>
              <div className="skel" style={{ width: 40, height: 40, borderRadius: '42% 58% 48% 52% / 52% 48% 55% 45%' }}></div>
              <div className="colx" style={{ gap: 7, flex: 1 }}><div className="skel" style={{ width: '55%', height: 11 }}></div><div className="skel" style={{ width: '32%', height: 9 }}></div></div>
              <div className="skel" style={{ width: 62, height: 13 }}></div>
            </div>
          ))}
        </Demo>
        <Demo cap="chart skeleton">
          <div className="skel" style={{ height: 128, borderRadius: 20 }}></div>
          <div className="rowx g8" style={{ marginTop: 12 }}>{[44, 60, 38].map((w, i) => <div key={i} className="skel" style={{ width: w, height: 22, borderRadius: 999 }}></div>)}</div>
        </Demo>
        <Demo cap="inline">
          <div className="colx" style={{ gap: 14 }}>
            <div className="rowx g8"><span className="spin"></span><span style={{ fontSize: 12.5, color: 'var(--mut)' }}>fetching 24 transactions…</span></div>
            <div className="pbar"><i style={{ width: '38%' }}></i></div>
            <button className="btn sm" disabled><span className="spin"></span>importing</button>
          </div>
        </Demo>
      </div>
    </Sec>
  );
}

Object.assign(window, { SecSelection, SecMeters, SecStatus });
