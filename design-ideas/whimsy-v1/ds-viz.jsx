// 12 · data viz
const { useState } = React;

function BarList({ items, total }) {
  return (
    <div className="colx" style={{ gap: 13 }}>
      {items.map((c) => (
        <div key={c.name} style={hue(c.h)}>
          <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>{c.name}</span>
            <span style={{ fontFamily: 'var(--disp)', fontSize: 11.5, color: 'var(--mut)' }}>{mm(c.v)} · {Math.round(c.v / total * 100)}%</span>
          </div>
          <div className="candy" style={{ height: 8 }}><div className="fill" style={{ width: (c.v / total * 100 * 2.1) + '%' }}></div></div>
        </div>
      ))}
    </div>
  );
}

function SecViz() {
  const [r, setR] = useState('1y');
  const total = DS.CATEGORIES.reduce((s, c) => s + c.v, 0);
  return (
    <Sec id="viz" n="12" title="data viz" sub="Five chart types, no more. Each is drawn by hand in SVG so it can glow: a blurred copy of the stroke sits under the crisp one at 50% opacity. Axes are 10px --faint, gridlines are dashed 3/6 at 7% white.">
      <Sub t="glow area" note="one series over time — net worth, balance, cumulative" />
      <Demo cls="solid" style={{ '--wc': H.lav.c }}>
        <div className="whead">
          <div><div className="wtitle">net worth, going up</div><div className="wsub">4 accounts · refreshed 2 min ago</div></div>
          <div className="seg">{['6m', '1y'].map((x) => <button key={x} className={r === x ? 'on' : ''} onClick={() => setR(x)}>{x}</button>)}</div>
        </div>
        <GlowArea key={r} data={r === '6m' ? DS.NETWORTH.slice(6) : DS.NETWORTH} color={H.lime.c} id="dsnw" />
      </Demo>

      <div className="g2" style={{ marginTop: 18 }}>
        <Demo cls="solid" style={{ '--wc': H.lime.c }} cap="lollipops — two series compared, monthly">
          <Lollipops data={DS.CASHFLOW6} cIn={H.lime.c} cOut={H.coral.c} />
          <div className="rowx g8" style={{ marginTop: 4 }}>
            <span className="dpill" style={hue('lime')}><i></i>in</span>
            <span className="dpill" style={hue('coral')}><i></i>out</span>
            <span className="specs" style={{ marginLeft: 6 }}>never a stacked bar — the gap is the story</span>
          </div>
        </Demo>
        <Demo cls="solid" style={{ '--wc': H.pink.c }} cap="candy donut — composition of a whole">
          <div className="dwrap">
            <CandyDonut items={DS.CATEGORIES} hues={H} />
            <div className="dlegend">{DS.CATEGORIES.slice(0, 4).map((c) => <span key={c.name} className="dpill" style={hue(c.h)}><i></i>{c.name}<span className="dv">{mm(c.v)}</span></span>)}</div>
          </div>
        </Demo>
      </div>

      <Sub t="small multiples" />
      <div className="g3">
        <Demo cap="spark line · in a row or header">
          <GlowSpark vals={DS.HOLD_SPARK} color={H.aqua.c} id="dssp" />
          <div className="rowx" style={{ justifyContent: 'space-between', marginTop: 10 }}><span className="lb">12 months</span><span className="chip up">↑ 3.4%</span></div>
        </Demo>
        <Demo cap="goal rings · progress at a glance">
          <div className="rowx g20" style={{ justifyContent: 'space-around' }}>
            {DS.GOALS.map((g) => <Item key={g.name} lb={g.name.toLowerCase()} ctr><GoalRing frac={g.saved / g.target} color={H[g.h].c} size={60} /></Item>)}
          </div>
        </Demo>
        <Demo cap="bar list · ranked categories">
          <BarList items={DS.CATEGORIES.slice(0, 4)} total={total} />
        </Demo>
      </div>

      <Sub t="rules" />
      <div className="g2">
        <Demo cap="anatomy">
          <div className="specs">
            <div><b>stroke</b> 2.5px crisp + 5px blurred copy @ .55 opacity</div>
            <div><b>fill</b> vertical gradient, 24% → 0%</div>
            <div><b>gridlines</b> rgba(255,255,255,.07) dashed 3 6 — 3 lines max</div>
            <div><b>labels</b> Outfit 600 · 10px · --faint · every other tick</div>
            <div><b>dots</b> r6 with a 3px --bg ring so they punch out</div>
            <div><b>entry</b> line draws over 1.6s, fill fades in at 1.3s</div>
            <div><b>hover</b> dashed crosshair + .tt tooltip, never a legend swap</div>
          </div>
        </Demo>
        <div className="colx">
          <DoDont
            yes={['Round to the nearest hundred on axes — $73k, not $73,140', 'Give the chart the widget’s hue and let everything match', 'Let a single line be the whole widget']}
            no={['Pie charts with more than 6 slices — the donut caps at 6', 'Gridlines on both axes', 'A y-axis that doesn’t start where the data lives']} />
          <Demo cap="empty chart">
            <div className="empty" style={{ ...hue('lav'), padding: '26px 20px' }}><span className="glyph lg">{I('Chart', 22)}</span><div className="et" style={{ fontSize: 13 }}>not enough history yet</div><div className="es">come back after a week of activity.</div></div>
          </Demo>
        </div>
      </div>
    </Sec>
  );
}

Object.assign(window, { SecViz, BarList });
