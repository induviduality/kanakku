// 19–20 · compositions & voice
const { useState } = React;

function SecScreens() {
  const [tab, setTab] = useState('all');
  const budTotal = DS.BUDGETS.reduce((s, b) => s + b.cap, 0), budSpent = DS.BUDGETS.reduce((s, b) => s + b.spent, 0);
  return (
    <Sec id="screens" n="20" title="compositions" sub="The parts assembled. Every screen follows the same skeleton — chrome, one hero fact, then a 12-column grid of hue-owned widgets — and every screen ends with a sign-off.">
      <Sub t="activity" note="header · tabs · filters · grouped rows · pager" />
      <Demo cls="solid">
        <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
          <div><div style={{ fontFamily: 'var(--disp)', fontWeight: 600, fontSize: 21 }}>every move you made</div><div className="wsub">24 in november · $6,239 out, $12,480 in</div></div>
          <div className="rowx g8"><button className="btn-ghost lg">{I('Download', 13)}export</button><button className="btn sm">{I('Plus', 13, { sw: 2.2 })}add expense</button></div>
        </div>
        <div className="tabs" style={{ marginBottom: 14 }}>
          {[['all', 24], ['expenses', 19], ['income', 3], ['transfers', 2]].map(([t, n]) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}<span className="ct">{n}</span></button>)}
        </div>
        <div className="rowx g8" style={{ marginBottom: 6 }}>
          <label className="search" style={{ width: 240, height: 34 }}>{I('Search', 14)}<input placeholder="search merchants…" /></label>
          <span className="chipx on">{I('Check', 12, { sw: 2.6 })}november</span>
          <span className="chipx tone" style={hue('lime')}>groceries<i className="x">{I('Close', 12, { sw: 2.4 })}</i></span>
          <span className="chipx dash">{I('Filter', 12)}add filter</span>
          <div className="grow" style={{ flex: 1 }}></div>
          <div className="seg"><button className="on">list</button><button>table</button></div>
        </div>
        {[['today · nov 25', -170.72, [{ name: 'Whole Foods', when: '6:42p', icon: 'Cart', h: 'lime', cat: 'groceries', amount: -148.32 }, { name: 'Blue Bottle', when: '8:10a', icon: 'Coffee', h: 'coral', cat: 'lil treat', amount: -22.4 }]],
        ['yesterday · nov 24', 6194.6, [{ name: 'Stripe payroll', when: '9:00a', icon: 'Bolt', h: 'aqua', cat: 'money in!', amount: 6240 }, { name: 'Uber', when: '11:20p', icon: 'Bolt', h: 'butter', cat: 'transport', amount: -22.4 }, { name: 'SQ *MERCHANT 4471', when: '7:02p', icon: 'Tag', h: 'butter', cat: '?', amount: -23 }]],
        ['nov 22', -494.09, [{ name: 'Delta Air', when: 'pending', icon: 'Plane', h: 'pink', cat: 'travel ✈', amount: -482.1, pend: true, chip: ['pending', 'neutral'] }, { name: 'Spotify', when: 'monthly', icon: 'Music', h: 'lav', cat: 'subs', amount: -11.99, rec: true }]]].map(([d, tot, items]) => (
          <div key={d}>
            <div className="dayh">{d}<hr /><span className="tot">{tot > 0 ? '+' : '−'}{mm(tot, true)}</span></div>
            {items.map((t) => <Txn key={t.name} t={t} />)}
          </div>
        ))}
        <div className="rowx" style={{ justifyContent: 'space-between', marginTop: 20 }}>
          <span className="lb">showing 7 of 24</span>
          <div className="pager"><button className="pg">{I('Chevron', 13, { style: { transform: 'rotate(180deg)' } })}</button><button className="pg on">1</button><button className="pg">2</button><button className="pg">3</button><button className="pg">{I('Chevron', 13)}</button></div>
        </div>
      </Demo>

      <Sub t="budgets" note="one hero fact, then the envelopes" />
      <Demo cls="solid">
        <div className="grid">
          <section className="w s5" style={{ '--wc': H.butter.c }}>
            <div className="wtitle">november envelopes</div>
            <div style={{ fontFamily: 'var(--disp)', fontWeight: 600, fontSize: 34, margin: '12px 0 6px' }}>{mm(budTotal - budSpent)}</div>
            <div className="wsub" style={{ marginBottom: 14 }}>left of {mm(budTotal)} · resets in 5 days</div>
            <div className="candy" style={{ ...hue('butter'), height: 12 }}><div className="fill" style={{ width: (budSpent / budTotal * 100) + '%' }}></div></div>
            <div className="footchip" style={{ marginTop: 16 }}>{I('Sparkle', 14)}<span>you're <b>$212 ahead</b> of pace</span></div>
          </section>
          <section className="w r-alt s7" style={{ '--wc': H.coral.c }}>
            <div className="whead"><div><div className="wtitle">where it's going</div><div className="wsub">5 envelopes · 1 over</div></div><button className="btn-ghost">{I('Plus', 12)}new</button></div>
            <div className="g3">
              {DS.BUDGETS.map((b) => {
                const f = b.spent / b.cap, over = f > 1;
                return (
                  <div key={b.name} style={{ ...hue(over ? 'coral' : b.h), padding: 14, borderRadius: 20, background: 'rgba(255,255,255,0.035)', border: '1px solid var(--line)' }}>
                    <span className="glyph sm" style={{ marginBottom: 9 }}>{I(b.icon, 14)}</span>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{b.name}</div>
                    <div style={{ fontFamily: 'var(--disp)', fontSize: 14, margin: '4px 0 8px' }}>{mm(Math.abs(b.cap - b.spent))}</div>
                    <div className="candy" style={{ height: 7 }}><div className="fill" style={{ width: Math.min(f, 1) * 100 + '%' }}></div></div>
                    <div className="lb" style={{ marginTop: 6, color: over ? 'var(--coral)' : null }}>{over ? 'over' : 'left'}</div>
                  </div>
                );
              })}
              <div style={{ display: 'grid', placeItems: 'center', gap: 7, borderRadius: 20, border: '1.5px dashed rgba(255,255,255,.16)', color: 'var(--mut)', minHeight: 132, cursor: 'pointer' }}>
                <span className="glyph sm" style={hue('lime')}>{I('Plus', 15, { sw: 2.2 })}</span><span style={{ fontSize: 11.5, fontWeight: 600 }}>new envelope</span>
              </div>
            </div>
          </section>
          <div className="s12"><div className="banner" style={hue('butter')}><span className="glyph sm">{I('Bell', 15)}</span><div><div className="bt">fun stuff is $22 over</div><div className="bs">5 days left. move $22 from groceries — you're under there anyway.</div></div><div className="rowx g8" style={{ marginLeft: 'auto' }}><button className="btn sm hued" style={hue('butter')}>move it</button><button className="btn-ghost">not now</button></div></div></div>
        </div>
        <div className="signoff"><span className="sp">✦</span><span>that's the whole picture — go be great</span><span className="sp">✦</span></div>
      </Demo>

      <Sub t="the live dashboard" />
      <a href="index.html" style={{ textDecoration: 'none', display: 'block' }}>
        <div className="w r-alt2" style={{ '--wc': H.lime.c, display: 'flex', alignItems: 'center', gap: 18 }}>
          <span className="glyph xl" style={hue('lime')}>{I('Home', 28)}</span>
          <div style={{ flex: 1 }}>
            <div className="wtitle" style={{ fontSize: 16 }}>the overview screen</div>
            <div className="wsub">ten widgets, five charts, one dock — every rule in this document, running.</div>
          </div>
          <span className="btn">open dashboard{I('ArrowUpRight', 15)}</span>
        </div>
      </a>
    </Sec>
  );
}

const COPY = [
  ['balance is negative', 'Insufficient funds', "you're $42 under — want to move some from savings?"],
  ['over budget', 'Budget exceeded by $22.00', 'oops — $22 over. happens to the best of us'],
  ['empty list', 'No data available', "nothing spent today. either you're being good or the bank is being slow"],
  ['saved', 'Transaction created successfully', 'expense saved'],
  ['good month', 'Savings rate: 50%', 'you kept 50¢ of every $1 — best month all year'],
  ['sync broke', 'Error: connection failed (403)', 'first horizon needs a re-login. balances are 3 days stale'],
];

function SecVoice() {
  return (
    <Sec id="voice" n="21" title="voice & tone" sub="Kanakku talks like a friend who happens to be good with money: lowercase, specific, never smug. It never says “utilize”, never says “oops!” with an exclamation mark, and never makes someone feel bad about a $7 coffee.">
      <Sub t="rewrites" />
      <Demo cls="pad0">
        <table className="tbl">
          <thead><tr><th style={{ paddingLeft: 22 }}>situation</th><th>a bank would say</th><th>we say</th></tr></thead>
          <tbody>{COPY.map(([s, a, b]) => (
            <tr key={s}><td style={{ paddingLeft: 22, color: 'var(--faint)', width: 150 }}>{s}</td>
              <td style={{ color: 'var(--mut)', textDecoration: 'line-through', textDecorationColor: 'rgba(255,110,94,.5)' }}>{a}</td>
              <td style={{ fontWeight: 600 }}>{b}</td></tr>))}
          </tbody>
        </table>
      </Demo>

      <Sub t="numbers" note="the rules that keep money legible" />
      <div className="g3">
        <Demo cap="cents">
          <div className="colx" style={{ gap: 10 }}>
            <div className="rowx" style={{ justifyContent: 'space-between' }}><span className="lb">a single entry</span><span className="num" style={{ fontSize: 14 }}>−$148.32</span></div>
            <div className="rowx" style={{ justifyContent: 'space-between' }}><span className="lb">an aggregate</span><span className="num" style={{ fontSize: 14 }}>$6,239</span></div>
            <div className="rowx" style={{ justifyContent: 'space-between' }}><span className="lb">a chart axis</span><span className="num" style={{ fontSize: 14 }}>$73k</span></div>
            <div className="rowx" style={{ justifyContent: 'space-between' }}><span className="lb">the hero</span><span className="num" style={{ fontSize: 14 }}>$84,296<span style={{ fontSize: '.62em', opacity: .7 }}>.40</span></span></div>
          </div>
        </Demo>
        <Demo cap="signs">
          <div className="specs">
            <div><b>−</b> true minus (U+2212), never a hyphen</div>
            <div><b>+</b> only on income and refunds</div>
            <div><b>lime</b> for money in · <b>--ink</b> for money out</div>
            <div><b>coral</b> only when something is wrong, not merely spent</div>
            <div><b>↑ ↓</b> lead a delta chip, never a number</div>
          </div>
        </Demo>
        <Demo cap="time">
          <div className="specs">
            <div><b>today, 6:42p</b> — same day</div>
            <div><b>yesterday</b> — no time needed</div>
            <div><b>nov 21</b> — this year</div>
            <div><b>nov 21 · pending</b> — status appended with ·</div>
            <div><b>6 weeks early!</b> — relative beats absolute for goals</div>
          </div>
        </Demo>
      </div>

      <div style={{ marginTop: 18 }}>
        <DoDont
          yes={['Lowercase for everything the product says', 'Name the exact number and the exact next move', 'Let a win be a win — “a personal best”, “6 weeks early”', 'Offer an out in every warning: “move $22 from groceries?”']}
          no={['Exclamation marks stacked on emoji — the ✦ star is the only flourish', 'Blame: “you overspent”, “you failed your budget”', 'Bank language: transaction posted, insufficient funds, utilize', 'Copy that needs a number and doesn’t have one']} />
      </div>

      <Sub t="the star" note="✦ is the only decorative glyph in the system" />
      <Demo>
        <div className="rowx g20">
          <Item lb="wordmark"><div className="wordmark">kanakku<span className="star">✦</span></div></Item>
          <Item lb="popover title"><h4 style={{ margin: 0, fontFamily: 'var(--disp)', fontWeight: 500, fontSize: 13.5 }}>while you were out ✦</h4></Item>
          <Item lb="rewards"><b style={{ color: H.butter.c, fontFamily: 'var(--disp)', fontSize: 13 }}>12,480 pts ✦</b></Item>
          <Item lb="sign-off"><div className="signoff" style={{ marginTop: 0, fontSize: 12 }}><span className="sp">✦</span><span>go be great</span><span className="sp">✦</span></div></Item>
        </div>
      </Demo>
    </Sec>
  );
}

Object.assign(window, { SecScreens, SecVoice });
