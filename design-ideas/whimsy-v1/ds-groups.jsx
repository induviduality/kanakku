// 15–16 · stacking & carousels
const { useState } = React;

function Goal({ g, rot, compact }) {
  return (
    <div className="gcard" style={{ ...hue(g.h), '--rot': (compact ? 0 : rot) + 'deg', ...(compact ? { padding: '11px 14px', borderRadius: 18 } : {}) }}>
      <GoalRing frac={g.saved / g.target} color={H[g.h].c} size={compact ? 40 : 50} />
      <div className="gm"><div className="gn" style={compact ? { fontSize: 13 } : null}>{g.name}</div><div className="gs"><b>{mm(g.saved)}</b> of {mm(g.target)}</div></div>
      {!compact && <span className="eta">{g.eta}</span>}
    </div>
  );
}

/* The tilt cycle. Eight steps, no two neighbours lean the same way,
   amplitude wanders so a long stack never looks periodic. */
const TILT = [-1.6, 1.2, -0.8, 1.9, -1.3, 0.7, -2.1, 1.5];
const tilt = (i, damp = 1) => +(TILT[i % TILT.length] * damp).toFixed(2);

const LAYOUTS = {
  stack: { lb: 'vertical stack', note: 'tilt cycles −1.6° / +1.2° / −0.8°, gap 14' },
  row: { lb: 'horizontal row', note: 'tilt grows toward the edges, gap 16' },
  grid: { lb: 'two-up grid', note: 'diagonal pairs share a tilt sign, gap 16' },
  long: { lb: 'long stack · 8', note: 'the cycle repeats — tilt never runs out, it just never rhymes' },
  compact: { lb: 'dense list · 8', note: 'same cycle at 35% amplitude — still crooked, never rowdy' },
};

function SecStacking() {
  const [lay, setLay] = useState('stack');
  const G = DS.GOALS;
  const many = [...G,
    { name: 'New laptop', saved: 900, target: 2400, h: 'lav', eta: 'by may' },
    { name: 'Wedding gift fund', saved: 300, target: 800, h: 'pink', eta: 'by feb' },
    { name: 'Winter tyres', saved: 210, target: 600, h: 'coral', eta: 'by dec' },
    { name: 'Pottery class', saved: 145, target: 400, h: 'butter', eta: 'january' },
    { name: 'Move-out fund', saved: 2100, target: 8000, h: 'aqua', eta: 'next summer' }];
  return (
    <Sec id="stacking" n="15" title="stacking" sub="Tilted cards are the reason the product feels hand-made — and the reason grouping needs rules. The short version: tilt follows a repeating eight-step cycle, its amplitude damps as density rises, and anything tilted gets 14–16px of breathing room instead of the usual 20.">
      <Sub t="the goals list in five directions" note="same card, five containers" />
      <div className="rowx g8" style={{ marginBottom: 14 }}>
        {Object.keys(LAYOUTS).map((k) => <button key={k} className={'chipx' + (lay === k ? ' on' : '')} onClick={() => setLay(k)}>{LAYOUTS[k].lb}</button>)}
      </div>
      <Demo cap={LAYOUTS[lay].note}>
        {lay === 'stack' && <div className="goals" style={{ maxWidth: 460 }}>{G.map((g, i) => <Goal key={g.name} g={g} rot={tilt(i)} />)}</div>}
        {lay === 'row' && <div className="g3" style={{ gap: 16, alignItems: 'start' }}>{G.map((g, i) => <Goal key={g.name} g={g} rot={[-2, 0.6, 2][i]} />)}</div>}
        {lay === 'grid' && <div className="g2" style={{ gap: 16, maxWidth: 820 }}>{many.slice(0, 6).map((g, i) => <Goal key={g.name} g={g} rot={tilt(i)} />)}</div>}
        {lay === 'long' && <div className="goals" style={{ maxWidth: 460 }}>{many.map((g, i) => <Goal key={g.name} g={g} rot={tilt(i)} />)}</div>}
        {lay === 'compact' && <div className="colx" style={{ gap: 9, maxWidth: 460 }}>{many.map((g, i) => <Goal key={g.name} g={g} rot={tilt(i, 0.35)} compact />)}</div>}
      </Demo>
      <Note>Tilt is a rhythm, not a budget. Long lists keep leaning — cycle the eight-step sequence, never repeat a lean twice in a row, and damp the amplitude as rows get denser. The only place tilt goes to zero is a table.</Note>
      <Demo cap="the cycle" cls="tight" style={{ marginTop: 14 }}>
        <div className="rowx g8">{TILT.map((t, i) => (
          <span key={i} className="tok" style={{ transform: `rotate(${t}deg)`, display: 'inline-block' }}>{i + 1} · {t > 0 ? '+' : ''}{t}°</span>
        ))}<span className="specs" style={{ marginLeft: 8 }}>…then start over</span></div>
      </Demo>

      <Sub t="grouped by day" note="the activity list — sticky header, running total" />
      <div className="g2">
        <Demo cls="solid">
          {[['today · nov 25', -170.72, [{ name: 'Whole Foods', when: '6:42p', icon: 'Cart', h: 'lime', cat: 'groceries', amount: -148.32 }, { name: 'Blue Bottle', when: '8:10a', icon: 'Coffee', h: 'coral', cat: 'lil treat', amount: -22.4 }]],
          ['yesterday', 6217.6, [{ name: 'Stripe payroll', when: '9:00a', icon: 'Bolt', h: 'aqua', cat: 'money in!', amount: 6240 }, { name: 'Uber', when: '11:20p', icon: 'Bolt', h: 'butter', cat: 'transport', amount: -22.4 }]]].map(([d, tot, items]) => (
            <div key={d}>
              <div className="dayh">{d}<hr /><span className="tot">{tot > 0 ? '+' : '−'}{mm(tot, true)}</span></div>
              {items.map((t) => <Txn key={t.name} t={t} />)}
            </div>
          ))}
          <div className="rowx" style={{ justifyContent: 'center', marginTop: 18 }}><button className="btn-ghost lg">{I('ChevronDown', 13)}load 18 more</button></div>
        </Demo>
        <div className="colx">
          <Demo cap="grouping rules">
            <div className="specs">
              <div><b>day header</b> 11px / .12em uppercase --faint + dashed rule + signed total</div>
              <div><b>rows</b> flush, divided by 1px --line-soft, no gap</div>
              <div><b>groups</b> 15px of air above each header</div>
              <div><b>page size</b> 20 rows, then “load 18 more” — never infinite by default</div>
              <div><b>empty day</b> omitted entirely, never shown as a zero</div>
            </div>
          </Demo>
          <Demo cap="density">
            <div className="rowx g8" style={{ marginBottom: 14 }}><span className="chipx on">comfortable</span><span className="chipx">compact</span></div>
            <div className="specs"><div><b>comfortable</b> 66px rows, glyphs, tilted tags — the dashboard</div><div><b>compact</b> 44px rows, no glyph, flat tags — the table view</div></div>
          </Demo>
        </div>
      </div>

      <Sub t="envelope grids" note="budgets stack two ways" />
      <div className="g2">
        <Demo cap="list — for comparing progress">
          {DS.BUDGETS.slice(0, 4).map((b) => {
            const f = b.spent / b.cap;
            return (
              <div key={b.name} className="bud" style={hue(f > 1 ? 'coral' : b.h)}>
                <div className="row"><div className="left"><span className="bic">{I(b.icon, 14)}</span><span className="name">{b.name}</span></div><span className="ratio"><b>{mm(b.spent)}</b> / {mm(b.cap)}</span></div>
                <div className="candy"><div className="fill" style={{ width: Math.min(f, 1) * 100 + '%' }}></div></div>
              </div>
            );
          })}
        </Demo>
        <Demo cap="tiles — for setting them up">
          <div className="g3">
            {DS.BUDGETS.map((b) => {
              const f = b.spent / b.cap, over = f > 1;
              return (
                <div key={b.name} className="w" style={{ ...hue(over ? 'coral' : b.h), '--wc': H[over ? 'coral' : b.h].c, padding: 15, borderRadius: 22 }}>
                  <span className="glyph sm" style={{ marginBottom: 10 }}>{I(b.icon, 14)}</span>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{b.name}</div>
                  <div style={{ fontFamily: 'var(--disp)', fontSize: 15, margin: '5px 0 9px' }}>{mm(b.cap - b.spent)}</div>
                  <div className="candy" style={{ height: 7 }}><div className="fill" style={{ width: Math.min(f, 1) * 100 + '%' }}></div></div>
                  <div className="lb" style={{ marginTop: 7 }}>{over ? 'over by ' + mm(b.spent - b.cap) : 'left to spend'}</div>
                </div>
              );
            })}
            <div style={{ display: 'grid', placeItems: 'center', gap: 8, borderRadius: 22, border: '1.5px dashed rgba(255,255,255,.16)', color: 'var(--mut)', minHeight: 140, cursor: 'pointer' }}>
              <span className="glyph sm" style={hue('lime')}>{I('Plus', 15, { sw: 2.2 })}</span><span style={{ fontSize: 11.5, fontWeight: 600 }}>new envelope</span>
            </div>
          </div>
        </Demo>
      </div>
    </Sec>
  );
}

function SecCarousels() {
  const [pg, setPg] = useState(0);
  const rail = [...DS.GOALS, { name: 'New laptop', saved: 900, target: 2400, h: 'lav', eta: 'by may' }, { name: 'Wedding gift', saved: 300, target: 800, h: 'pink', eta: 'by feb' }];
  return (
    <Sec id="carousels" n="16" title="carousels" sub="Two kinds of horizontal motion, and they must never appear on the same screen. The marquee runs by itself and is read-only. The snap rail waits for you and is browsable.">
      <Sub t="wins marquee · .ticker" note="36s loop · pauses on hover · masked at both ends" />
      <Demo cls="plain">
        <div className="ticker">
          <div className="track">{[...DS.WINS, ...DS.WINS].map((w, i) => <span key={i} className="tk" style={{ '--tc': H[w.h].c }}><i></i>{w.t}</span>)}</div>
        </div>
      </Demo>
      <div className="g3" style={{ marginTop: 16 }}>
        <Demo cap="rules" cls="tight"><div className="specs"><div><b>content</b> celebratory one-liners only — never actions</div><div><b>duplicate</b> the item list twice, translate −50%</div><div><b>mask</b> transparent → solid at 7% and 93%</div><div><b>dashed pill</b> border marks it as ambient, not clickable</div></div></Demo>
        <Demo cap="hue rotation" cls="tight"><div className="rowx g8">{HK.map((k) => <span key={k} className="tk" style={{ '--tc': H[k].c, fontSize: 11.5 }}><i></i>{k}</span>)}</div><div className="specs" style={{ marginTop: 10 }}>cycle all six in order — never repeat back to back</div></Demo>
        <Demo cap="reduced motion" cls="tight"><div className="specs"><div>the track stops and becomes a wrapped, static list of chips.</div></div><div className="rowx g8" style={{ marginTop: 12 }}>{DS.WINS.slice(0, 2).map((w) => <span key={w.t} className="tk" style={{ '--tc': H[w.h].c, fontSize: 11.5 }}><i></i>{w.t}</span>)}</div></Demo>
      </div>

      <Sub t="snap rail · .hscroll" note="scroll-snap · 14px gap · fixed-width cards" />
      <Demo>
        <div className="hscroll">
          {rail.map((g, i) => (
            <div key={g.name} className="w" style={{ ...hue(g.h), '--wc': H[g.h].c, width: 232, padding: 18, borderRadius: 26, transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
              <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 12 }}><GoalRing frac={g.saved / g.target} color={H[g.h].c} size={46} /><span className="eta" style={{ background: H[g.h].soft, color: H[g.h].c, padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700 }}>{g.eta}</span></div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{g.name}</div>
              <div style={{ fontSize: 11.5, color: 'var(--mut)', marginTop: 3 }}><b style={{ fontFamily: 'var(--disp)', fontSize: 11, fontWeight: 500, color: 'var(--ink)' }}>{mm(g.saved)}</b> of {mm(g.target)}</div>
            </div>
          ))}
          <div style={{ width: 150, display: 'grid', placeItems: 'center', gap: 8, borderRadius: 26, border: '1.5px dashed rgba(255,255,255,.16)', color: 'var(--mut)', cursor: 'pointer' }}>
            <span className="glyph" style={hue('aqua')}>{I('Plus', 17, { sw: 2.2 })}</span><span style={{ fontSize: 11.5, fontWeight: 600 }}>new goal</span>
          </div>
        </div>
      </Demo>

      <Sub t="rail controls" />
      <div className="g3">
        <Demo cap="arrows — desktop only" cls="tight"><div className="rowx g8"><button className="iconbtn">{I('Chevron', 15, { style: { transform: 'rotate(180deg)' } })}</button><button className="iconbtn">{I('Chevron', 15)}</button><span className="specs" style={{ marginLeft: 6 }}>pinned top-right of the widget head</span></div></Demo>
        <Demo cap="dots — 2–6 pages" cls="tight">
          <div className="rowx g8">{[0, 1, 2, 3].map((i) => <i key={i} onClick={() => setPg(i)} style={{ width: pg === i ? 22 : 8, height: 8, borderRadius: 999, background: pg === i ? 'var(--acc)' : 'rgba(255,255,255,.18)', cursor: 'pointer', transition: 'all .3s var(--bounce)' }}></i>)}</div>
        </Demo>
        <Demo cap="pager — long lists" cls="tight"><div className="pager"><button className="pg">{I('Chevron', 13, { style: { transform: 'rotate(180deg)' } })}</button>{[1, 2, 3].map((n) => <button key={n} className={'pg' + (n === 1 ? ' on' : '')}>{n}</button>)}<span className="lb" style={{ padding: '0 4px' }}>of 8</span><button className="pg">{I('Chevron', 13)}</button></div></Demo>
      </div>
    </Sec>
  );
}

Object.assign(window, { SecStacking, SecCarousels });
