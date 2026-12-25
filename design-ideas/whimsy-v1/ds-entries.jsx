// 13–14 · entries & cards
const { useState } = React;

const ROWS = [
  { k: 'expense — the default', t: { name: 'Whole Foods', when: 'today, 6:42p', icon: 'Cart', h: 'lime', cat: 'groceries', amount: -148.32 } },
  { k: 'income — amount goes lime and glows', t: { name: 'Stripe payroll', when: 'yesterday', icon: 'Bolt', h: 'aqua', cat: 'money in!', amount: 6240 } },
  { k: 'pending — dashed glyph, 72% opacity', t: { name: 'Delta Air', when: 'nov 21', icon: 'Plane', h: 'pink', cat: 'travel ✈', amount: -482.1, pend: true, chip: ['pending', 'neutral'] } },
  { k: 'recurring — repeat mark after the name', t: { name: 'Spotify', when: 'nov 22 · monthly', icon: 'Music', h: 'lav', cat: 'subs', amount: -11.99, rec: true } },
  { k: 'split — who else is in it', t: { name: 'Birthday dinner', when: 'nov 20 · 4 people', icon: 'Coffee', h: 'coral', cat: 'dining out', amount: -212.4, people: ['MI', 'PR', 'JK'] } },
  { k: 'uncategorized — asks for help', t: { name: 'SQ *MERCHANT 4471', when: 'nov 19', icon: 'Tag', h: 'butter', cat: '?', amount: -34.5 } },
  { k: 'flagged — bell, coral, needs a look', t: { name: 'Unknown charge', when: 'nov 18 · flagged', icon: 'Shield', h: 'coral', cat: 'review', amount: -89, flag: true } },
  { k: 'refund — positive but not income', t: { name: 'Zara return', when: 'nov 17', icon: 'Tag', h: 'aqua', cat: 'refund', amount: 64.9 } },
  { k: 'selected — checkbox + accent wash', t: { name: 'Uber', when: 'yesterday', icon: 'Bolt', h: 'butter', cat: 'transport', amount: -22.4, sel: true } },
];

function SecEntries() {
  return (
    <Sec id="entries" n="13" title="entries" sub="The transaction row is the atom of an expense tracker — it appears more than anything else, so it carries nine variants and one shape: blobby glyph, name over timestamp, tilted category tag, right-aligned display-type amount.">
      <Sub t="transaction row · .txn" note="66px tall · glyph rotates −10° on hover" />
      <Demo>
        {ROWS.map((r) => <div key={r.k} style={{ marginBottom: 14 }}><div className="lb" style={{ marginBottom: 3 }}>{r.k}</div><Txn t={r.t} /></div>)}
        <div className="lb" style={{ marginBottom: 3 }}>transfer — between your own accounts</div>
        <div className="txn" style={hue('lav')}>
          <span className="logo">{I('Repeat', 16)}</span>
          <div className="meta"><div className="name">checking → savings</div><div className="when">nov 16 · auto</div></div>
          <span className="cat">transfer</span>
          <div className="amt" style={{ color: 'var(--mut)' }}>$500.00</div>
        </div>
      </Demo>

      <Sub t="dense table" note="for the full activity page — same data, no glyphs" />
      <Demo cls="solid">
        <table className="tbl">
          <thead><tr><th style={{ width: 30 }}></th><th>merchant</th><th>category</th><th>account</th><th>date</th><th style={{ textAlign: 'right' }}>amount</th></tr></thead>
          <tbody>
            {[['Whole Foods', 'groceries', 'lime', 'checking', 'nov 25', -148.32], ['Stripe payroll', 'money in!', 'aqua', 'checking', 'nov 24', 6240], ['Uber', 'transport', 'butter', 'juniper', 'nov 24', -22.4], ['Spotify', 'subs', 'lav', 'juniper', 'nov 22', -11.99]].map((r) => (
              <tr key={r[0]}><td><span className="cbx" style={{ width: 18, height: 18, borderRadius: 6 }}></span></td>
                <td style={{ fontWeight: 600 }}>{r[0]}</td>
                <td><span className="cat-tag" style={{ ...hue(r[2]), '--rot': '0deg' }}>{r[1]}</span></td>
                <td style={{ color: 'var(--mut)' }}>{r[3]}</td>
                <td style={{ color: 'var(--faint)' }}>{r[4]}</td>
                <td className={'n' + (r[5] > 0 ? ' pos' : '')}>{r[5] > 0 ? '+' : '−'}{mm(r[5], true)}</td></tr>
            ))}
          </tbody>
        </table>
      </Demo>

      <Sub t="other row types" />
      <div className="g3">
        <Demo cap="account · .arow">
          {DS.ACCOUNTS.slice(0, 3).map((a) => (
            <div key={a.name} className="arow" style={hue(a.h)}>
              <span className="aic">{I(a.icon, 16)}</span>
              <div className="am"><div className="an">{a.name}</div><div className="ab">{a.sub}</div></div>
              <div className="av"><div className="v">{a.v < 0 ? '−' : ''}{mm(a.v, true)}</div>{a.d != null && <div className={'d ' + (a.d >= 0 ? 'up' : 'dn')}>{a.d >= 0 ? '↑' : '↓'} {Math.abs(a.d)}%</div>}</div>
            </div>
          ))}
          <div className="arow" style={hue('coral')}>
            <span className="aic">{I('Bolt', 16)}</span>
            <div className="am"><div className="an">First Horizon</div><div className="ab" style={{ color: 'var(--coral)' }}>needs re-login</div></div>
            <button className="btn-ghost">fix</button>
          </div>
          <div className="footchip" style={{ cursor: 'pointer' }}>{I('Plus', 14)}<span>link another account</span></div>
        </Demo>
        <Demo cap="holding · .hold">
          {DS.HOLDINGS.map((h) => (
            <div key={h.t} className="hold"><span className="tick">{h.t}</span><div className="hm"><div className="hn">{h.n}</div></div>
              <div className="hv"><div className="v">{mm(h.v)}</div><div className={'d ' + (h.d >= 0 ? 'up' : 'dn')}>{h.d >= 0 ? '↑' : '↓'} {Math.abs(h.d)}%</div></div></div>
          ))}
          <div className="cap" style={{ marginTop: 16, marginBottom: 10 }}>subscription</div>
          {[['Spotify', 'Music', 'lav', 11.99, 'nov 22'], ['Headspace', 'Leaf', 'aqua', 12.99, 'unused 73d']].map((s) => (
            <div key={s[0]} className="hold" style={hue(s[2])}>
              <span className="glyph sm">{I(s[1], 14)}</span>
              <div className="hm"><div className="hn">{s[0]}</div><div className="ab" style={{ fontSize: 11.5, color: 'var(--faint)' }}>{s[4]}</div></div>
              <div className="hv"><div className="v">{mm(s[3], true)}</div><div className="d" style={{ color: 'var(--faint)' }}>/mo</div></div>
            </div>
          ))}
        </Demo>
        <Demo cap="notification · .notif">
          {DS.NOTIFS.map((n) => (
            <div key={n.t} className="notif" style={hue(n.h)}><span className="nic">{I(n.icon, 15)}</span><div><div className="nt">{n.t}</div><div className="ns">{n.s}</div></div></div>
          ))}
          <div className="cap" style={{ marginTop: 16, marginBottom: 10 }}>upcoming bill</div>
          <div className="notif" style={hue('butter')}><span className="nic">{I('Calendar', 15)}</span><div><div className="nt">rent · dec 1</div><div className="ns">$2,150 · autopay from checking</div></div><span style={{ marginLeft: 'auto', fontFamily: 'var(--disp)', fontSize: 12.5 }}>6d</span></div>
        </Demo>
      </div>
    </Sec>
  );
}

function SecCards() {
  const [f] = useState(DS.CARD.balance / DS.CARD.limit);
  return (
    <Sec id="cards" n="14" title="cards" sub="Every widget is the same object with a different radius: 30px is the default, and every third card in a row takes r-alt / r-alt2 so the page never falls into a grid of identical boxes.">
      <Sub t="widget anatomy" />
      <div className="g2">
        <Demo cls="plain">
          <section className="w" style={{ '--wc': H.aqua.c }}>
            <div className="whead">
              <div><div className="wtitle">the stash</div><div className="wsub">4 places your money lives</div></div>
              <div className="wtools"><button className="btn-ghost">{I('Plus', 12)}link</button></div>
            </div>
            <div className="arow" style={hue('aqua')}><span className="aic">{I('Vault', 16)}</span><div className="am"><div className="an">Big-sleep savings</div><div className="ab">Marcus ·· 8847</div></div><div className="av"><div className="v">$31,208.44</div><div className="d up">↑ 0.8%</div></div></div>
            <div className="footchip">{I('Calendar', 14)}<span>next up: <b>rent</b> · dec 1</span><span className="fv">$2,150</span></div>
          </section>
        </Demo>
        <Demo cap="parts">
          <div className="specs">
            <div><b>.w</b> — 30px radius, 24px pad, gradient fill, 1px line</div>
            <div><b>--wc</b> — the widget's hue. Sets the title dot, hover border and glow</div>
            <div><b>.wtitle</b> — Unbounded 500 / 14.5, lowercase, pulsing 9px dot before it</div>
            <div><b>.wsub</b> — Outfit 500 / 12 --mut, one line of context or a count</div>
            <div><b>.wtools</b> — ghost buttons or a .seg, never a primary</div>
            <div><b>.footchip</b> — dashed summary pinned to the bottom</div>
            <div><b>hover</b> — lifts 3px, border takes 40% of --wc, glow blooms</div>
          </div>
          <Toks list={['.s4 .s5 .s7 .s8 .s12', '.r-alt  46/22', '.r-alt2  22/46', '.r-big  40']} />
        </Demo>
      </div>

      <Sub t="radius rotation" note="apply in this order across a row" />
      <div className="g4">
        {[['.w', '30px'], ['.w.r-alt', '46px 22px 46px 22px'], ['.w.r-alt2', '22px 46px 22px 46px'], ['.w.r-big', '40px']].map(([c, r]) => (
          <div key={c} className="w" style={{ borderRadius: r, '--wc': H.lav.c, minHeight: 118 }}>
            <div className="wtitle" style={{ fontSize: 13 }}>{c}</div>
            <div className="wsub">{r}</div>
          </div>
        ))}
      </div>

      <Sub t="content cards" />
      <div className="g4">
        <Demo cls="plain">
          <div className="w" style={{ '--wc': H.lime.c, padding: 20 }}>
            <div className="lb" style={{ marginBottom: 10 }}>SPENT THIS MONTH</div>
            <div style={{ fontFamily: 'var(--disp)', fontSize: 27, fontWeight: 600 }}>$6,239</div>
            <div className="rowx g8" style={{ marginTop: 10 }}><span className="chip dn">↓ 6% vs oct</span></div>
          </div>
        </Demo>
        <Demo cls="plain">
          <div className="gcard" style={{ ...hue('aqua'), '--rot': '-1.6deg' }}>
            <GoalRing frac={.68} color={H.aqua.c} />
            <div className="gm"><div className="gn">Iceland trip</div><div className="gs"><b>$3,400</b> of $5,000</div></div>
            <span className="eta">6 weeks early!</span>
          </div>
        </Demo>
        <Demo cls="plain">
          <div className="w" style={{ '--wc': H.pink.c, padding: 18 }}>
            <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 12 }}><span className="glyph sm" style={hue('pink')}>{I('Sparkle', 15)}</span><span className="sticker" style={{ '--sc': H.pink.c, '--si': H.pink.ink, '--rot': '2deg', fontSize: 11, padding: '5px 10px' }}>new</span></div>
            <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.35 }}>you spend most on fridays</div>
            <div style={{ fontSize: 12, color: 'var(--mut)', marginTop: 5, lineHeight: 1.45 }}>avg $96 — nearly double a tuesday.</div>
          </div>
        </Demo>
        <Demo cls="plain">
          <div style={{ height: '100%', minHeight: 132, display: 'grid', placeItems: 'center', gap: 9, borderRadius: 30, border: '1.5px dashed rgba(255,255,255,.16)', color: 'var(--mut)', cursor: 'pointer', textAlign: 'center', padding: 16 }}>
            <span className="glyph" style={hue('lav')}>{I('Plus', 18, { sw: 2.2 })}</span>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>add a widget</span>
          </div>
        </Demo>
      </div>

      <div className="g2" style={{ marginTop: 18 }}>
        <Demo cls="plain">
          <div className="w r-alt" style={{ '--wc': H.lav.c }}>
            <div className="whead"><div><div className="wtitle">the plastic</div><div className="wsub">due dec 12 · autopay's got it</div></div></div>
            <div className="glossy">
              <div className="ctop"><span className="bank">juniper</span><span className="net">VISA</span></div>
              <div className="numb">{DS.CARD.numb}</div>
              <div className="cbot"><span>{DS.CARD.holder}</span><span>{DS.CARD.exp}</span></div>
            </div>
            <div className="ccstats">
              <div className="ccrow"><span>balance right now</span><b>{mm(DS.CARD.balance, true)}</b></div>
              <div className="candy" style={{ '--hc': H.lav.c }}><div className="fill" style={{ width: f * 100 + '%' }}></div></div>
              <div className="ccrow" style={{ fontSize: 11.5 }}><span>{Math.round(f * 100)}% of {mm(DS.CARD.limit)} limit</span><b style={{ color: H.butter.c }}>12,480 pts ✦</b></div>
            </div>
          </div>
        </Demo>
        <Demo cap="merchant & category tiles">
          <div className="g3">
            {[['Whole Foods', 'Cart', 'lime', 482, 6], ['Blue Bottle', 'Coffee', 'coral', 87, 12], ['Delta', 'Plane', 'pink', 482, 1]].map((m) => (
              <div key={m[0]} className="w" style={{ ...hue(m[2]), '--wc': H[m[2]].c, padding: 16, borderRadius: 24, textAlign: 'center' }}>
                <span className="glyph lg" style={{ margin: '0 auto 11px' }}>{I(m[1], 22)}</span>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{m[0]}</div>
                <div style={{ fontFamily: 'var(--disp)', fontSize: 14, marginTop: 5 }}>{mm(m[3])}</div>
                <div className="lb" style={{ marginTop: 4 }}>{m[4]} visits</div>
              </div>
            ))}
          </div>
        </Demo>
      </div>
    </Sec>
  );
}

Object.assign(window, { SecEntries, SecCards });
