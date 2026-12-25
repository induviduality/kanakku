// 17 · accounts & payment methods
const { useState } = React;

const NETS = { visa: ['VISA', 'lav'], mc: ['MC', 'coral'], amex: ['AMEX', 'aqua'], bank: ['ACH', 'butter'] };

const METHODS = [
  { net: 'visa', name: 'Juniper Rewards', num: '···· 4421', sub: 'exp 09/28 · maya iyer', tag: ['default', 'lime'], h: 'lav' },
  { net: 'mc', name: 'Orchard Everyday', num: '···· 8102', sub: 'exp 02/27', h: 'coral' },
  { net: 'bank', name: 'First Horizon', num: '···· 3021', sub: 'checking · verified', tag: ['for bills', 'aqua'], h: 'butter' },
  { net: 'amex', name: 'Meridian Platinum', num: '···· 1009', sub: 'exp 12/26 · expiring soon', warn: 'butter', h: 'aqua' },
  { net: 'visa', name: 'Old Juniper', num: '···· 7788', sub: 'expired 04/25 · last charge declined', bad: true, h: 'coral' },
];

function PM({ m, compact }) {
  const [net, nh] = NETS[m.net];
  return (
    <div className="pmrow" style={{ ...hue(m.h), opacity: m.bad ? .75 : 1 }}>
      <span className="brand" style={hue(nh)}>{net}</span>
      <div className="pmm">
        <div className="pmn">{m.name}<span style={{ fontFamily: 'var(--disp)', fontSize: 11.5, color: 'var(--mut)', fontWeight: 500 }}>{m.num}</span>
          {m.tag && <span className="chip tone" style={{ ...hue(m.tag[1]), fontSize: 10.5 }}>{m.tag[0]}</span>}
        </div>
        <div className="pms" style={m.bad ? { color: 'var(--coral)' } : m.warn ? { color: H[m.warn].c } : null}>{m.sub}</div>
      </div>
      {!compact && (m.bad
        ? <button className="btn-ghost">{I('Repeat', 12)}replace</button>
        : <button className="iconbtn" style={{ width: 30, height: 30 }}>{I('More', 15)}</button>)}
    </div>
  );
}

const GROUPS = [
  ['cash', 'lime', [['Everyday checking', 'Wallet', 'First Horizon ·· 3021', 12450.2, 2.1], ['Big-sleep savings', 'Vault', 'Marcus ·· 8847', 31208.44, 0.8]]],
  ['credit', 'coral', [['Juniper card', 'Card', 'visa ·· 4421 · due dec 12', -1493.14, null], ['Orchard everyday', 'Card', 'mastercard ·· 8102 · paid', 0, null]]],
  ['investments', 'lav', [['Brokerage', 'TrendUp', 'Vanguard · taxable', 42130.9, 3.4]]],
];

function AcctCard({ a, h, wide }) {
  const [name, icon, sub, v, d] = a;
  return (
    <div className="w" style={{ ...hue(h), '--wc': H[h].c, padding: 17, borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 12, cursor: 'pointer' }}>
      <div className="rowx" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span className="glyph">{I(icon, 17)}</span>
        {d != null ? <span className={'chip ' + (d >= 0 ? 'up' : 'dn')}>{d >= 0 ? '↑' : '↓'} {Math.abs(d)}%</span> : v < 0 ? <span className="chip tone" style={hue('coral')}>owing</span> : <span className="chip neutral">clear</span>}
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{name}</div>
        <div className="pms" style={{ fontSize: 11.5, color: 'var(--faint)' }}>{sub}</div>
      </div>
      <div style={{ fontFamily: 'var(--disp)', fontSize: wide ? 24 : 19, fontWeight: 600 }}>{v < 0 ? '−' : ''}{mm(v, true)}</div>
    </div>
  );
}

function SecAccounts() {
  const [tab, setTab] = useState('methods');
  const cash = GROUPS[0][2].reduce((s, a) => s + a[3], 0);
  return (
    <Sec id="accounts" n="17" title="accounts & payments" sub="Accounts are where money lives; payment methods are how it moves. Methods always live inside an account, never beside it — one card, one bank, one wallet, each pinned to the account it draws from.">
      <Sub t="account card" note="one per account · hue by type" />
      <div className="g4">
        <AcctCard a={GROUPS[0][2][0]} h="lime" />
        <AcctCard a={GROUPS[0][2][1]} h="aqua" />
        <AcctCard a={GROUPS[1][2][0]} h="coral" />
        <AcctCard a={GROUPS[2][2][0]} h="lav" />
      </div>

      <Sub t="grouped by type" note="header · subtotal · dashed add-slot" />
      <div className="g2">
        <Demo cls="solid">
          {GROUPS.map(([g, h, rows]) => (
            <div key={g}>
              <div className="dayh">{g}<hr /><span className="tot">{mm(rows.reduce((s, a) => s + a[3], 0), true)}</span></div>
              {rows.map((a) => (
                <div key={a[0]} className="arow" style={hue(h)}>
                  <span className="aic">{I(a[1], 16)}</span>
                  <div className="am"><div className="an">{a[0]}</div><div className="ab">{a[2]}</div></div>
                  <div className="av"><div className="v">{a[3] < 0 ? '−' : ''}{mm(a[3], true)}</div>{a[4] != null && <div className={'d ' + (a[4] >= 0 ? 'up' : 'dn')}>{a[4] >= 0 ? '↑' : '↓'} {Math.abs(a[4])}%</div>}</div>
                </div>
              ))}
            </div>
          ))}
          <div className="footchip" style={{ cursor: 'pointer' }}>{I('Plus', 14)}<span>link another account</span></div>
        </Demo>
        <div className="colx">
          <Demo cap="rules">
            <div className="specs">
              <div><b>group</b> cash → credit → investments → other, always that order</div>
              <div><b>subtotal</b> right-aligned in the group header, display type</div>
              <div><b>credit</b> shows what you owe as a negative, never as “available”</div>
              <div><b>stale</b> a broken link turns the row coral and swaps the value for a fix button</div>
              <div><b>empty</b> a dashed footchip closes every group list</div>
            </div>
          </Demo>
          <Demo cap="states">
            <div className="colx" style={{ gap: 4 }}>
              <div className="arow" style={hue('coral')}><span className="aic">{I('Bolt', 16)}</span><div className="am"><div className="an">First Horizon</div><div className="ab" style={{ color: 'var(--coral)' }}>needs re-login · 3 days stale</div></div><button className="btn-ghost">fix</button></div>
              <div className="arow" style={hue('lav')}><span className="aic">{I('Repeat', 16)}</span><div className="am"><div className="an">Marcus</div><div className="ab">syncing…</div></div><span className="spin" style={{ color: 'var(--lav)' }}></span></div>
              <div className="arow" style={{ ...hue('aqua'), opacity: .55 }}><span className="aic">{I('Vault', 16)}</span><div className="am"><div className="an">Old savings</div><div className="ab">hidden from totals</div></div><span className="chip neutral">hidden</span></div>
            </div>
          </Demo>
        </div>
      </div>

      <Sub t="payment methods" note="the row · lives inside an account" />
      <div className="g2">
        <Demo cls="solid">
          {METHODS.map((m) => <PM key={m.name} m={m} />)}
          <div className="footchip" style={{ cursor: 'pointer' }}>{I('Plus', 14)}<span>add a payment method</span></div>
        </Demo>
        <div className="colx">
          <Demo cap="anatomy">
            <div className="specs">
              <div><b>brand</b> 44×30 tint tile, network in 9px/800 — never a logo</div>
              <div><b>number</b> masked to the last four, display type, --mut</div>
              <div><b>default</b> a lime tone chip; exactly one per account</div>
              <div><b>expiring</b> sub-line turns butter 60 days out</div>
              <div><b>dead</b> row drops to 75%, sub-line coral, action becomes “replace”</div>
            </div>
          </Demo>
          <Demo cap="compact — for pickers and checkout">
            <div className="colx" style={{ gap: 2 }}>
              {METHODS.slice(0, 3).map((m, i) => (
                <label key={m.name} className="pickrow" style={{ margin: 0, gap: 12 }}>
                  <span className={'rad' + (i === 0 ? ' on' : '')}><i></i></span>
                  <span className="brand" style={hue(NETS[m.net][1])}>{NETS[m.net][0]}</span>
                  <div className="pm"><div className="pn">{m.name}</div><div className="ps">{m.num}</div></div>
                </label>
              ))}
            </div>
          </Demo>
        </div>
      </div>

      <Sub t="the wallet" note="cards fan out — they never sit in a neat list" />
      <div className="g2">
        <Demo cap="fanned stack · hover to spread">
          <div className="fan">
            {[['bubblegum', 'Meridian', 'AMEX', '···· 1009', H.pink.c], ['orchard', 'Orchard', 'MC', '···· 8102', H.aqua.c], ['juniper', 'Juniper', 'VISA', '···· 4421', H.lav.c]].map((c, i) => (
              <div key={c[0]} className="glossy fan-card" style={{ '--i': i - 1, zIndex: i, minHeight: 132, padding: 17 }}>
                <div className="ctop"><span className="bank">{c[1].toLowerCase()}</span><span className="net">{c[2]}</span></div>
                <div className="numb" style={{ fontSize: 12.5 }}>{c[3]}</div>
                <div className="cbot"><span>MAYA IYER</span><span>{['12/26', '02/27', '09/28'][i]}</span></div>
              </div>
            ))}
          </div>
        </Demo>
        <Demo cap="method tiles — for settings">
          <div className="g3">
            {METHODS.slice(0, 3).map((m) => (
              <div key={m.name} className="w" style={{ ...hue(m.h), '--wc': H[m.h].c, padding: 15, borderRadius: 22, textAlign: 'center' }}>
                <span className="brand" style={{ ...hue(NETS[m.net][1]), margin: '0 auto 10px' }}>{NETS[m.net][0]}</span>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{m.name}</div>
                <div style={{ fontFamily: 'var(--disp)', fontSize: 12.5, color: 'var(--mut)', marginTop: 4 }}>{m.num}</div>
                {m.tag && <span className="chip tone" style={{ ...hue(m.tag[1]), marginTop: 9, fontSize: 10.5 }}>{m.tag[0]}</span>}
              </div>
            ))}
            <div style={{ display: 'grid', placeItems: 'center', gap: 8, borderRadius: 22, border: '1.5px dashed rgba(255,255,255,.16)', color: 'var(--mut)', minHeight: 120, cursor: 'pointer' }}>
              <span className="glyph sm" style={hue('lav')}>{I('Plus', 15, { sw: 2.2 })}</span><span style={{ fontSize: 11.5, fontWeight: 600 }}>add card</span>
            </div>
          </div>
        </Demo>
      </div>

      <Sub t="account detail" note="the composition — methods nested under the account" />
      <Demo cls="solid">
        <div className="crumbs" style={{ marginBottom: 12 }}>accounts {I('Chevron', 12)} <b>Everyday checking</b></div>
        <div className="rowx" style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
          <div className="rowx" style={{ gap: 15 }}>
            <span className="glyph xl" style={hue('lime')}>{I('Wallet', 28)}</span>
            <div>
              <div style={{ fontFamily: 'var(--disp)', fontWeight: 600, fontSize: 21 }}>Everyday checking</div>
              <div className="wsub">First Horizon ·· 3021 · synced 2 min ago</div>
              <div style={{ fontFamily: 'var(--disp)', fontSize: 30, fontWeight: 600, marginTop: 8 }}>{mm(12450.2, true)}</div>
            </div>
          </div>
          <div className="rowx g8"><button className="btn-ghost lg">{I('Send', 13)}move money</button><button className="btn sm">{I('Plus', 13, { sw: 2.2 })}add method</button></div>
        </div>
        <div className="tabs" style={{ marginBottom: 16 }}>
          {[['methods', 4], ['activity', 24], ['statements', 12], ['settings', null]].map(([t, n]) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}{n && <span className="ct">{n}</span>}</button>
          ))}
        </div>
        <div className="grid">
          <section className="w s7" style={{ '--wc': H.lav.c }}>
            <div className="whead"><div><div className="wtitle">how money leaves this account</div><div className="wsub">4 methods · 1 needs replacing</div></div><button className="btn-ghost">{I('Plus', 12)}add</button></div>
            {METHODS.slice(0, 4).map((m) => <PM key={m.name} m={m} />)}
            <div className="footchip" style={{ marginTop: 14 }}>{I('Shield', 14)}<span>autopay pulls from <b>Juniper Rewards</b> on the 12th</span><span className="fv">$1,493</span></div>
          </section>
          <section className="w r-alt2 s5" style={{ '--wc': H.lime.c }}>
            <div className="whead"><div><div className="wtitle">recent moves</div><div className="wsub">this account only</div></div><button className="btn-ghost">see all</button></div>
            {[{ name: 'Whole Foods', when: 'today, 6:42p', icon: 'Cart', h: 'lime', cat: 'groceries', amount: -148.32 },
            { name: 'Stripe payroll', when: 'yesterday', icon: 'Bolt', h: 'aqua', cat: 'money in!', amount: 6240 },
            { name: 'Juniper autopay', when: 'nov 12 · recurring', icon: 'Card', h: 'lav', cat: 'transfer', amount: -1493.14, rec: true }].map((t) => <Txn key={t.name} t={t} />)}
          </section>
        </div>
      </Demo>

      <Sub t="accounts overview" note="the page that holds it all" />
      <Demo cls="solid">
        <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 18 }}>
          <div><div style={{ fontFamily: 'var(--disp)', fontWeight: 600, fontSize: 21 }}>everywhere your money is</div><div className="wsub">6 accounts · 5 payment methods · all synced</div></div>
          <button className="btn sm">{I('Plus', 13, { sw: 2.2 })}link account</button>
        </div>
        {GROUPS.map(([g, h, rows], gi) => (
          <div key={g} style={{ marginBottom: 18 }}>
            <div className="dayh">{g}<hr /><span className="tot">{mm(rows.reduce((s, a) => s + a[3], 0), true)}</span></div>
            <div className="g4">
              {rows.map((a) => <AcctCard key={a[0]} a={a} h={h} />)}
              {gi === 0 && <div style={{ display: 'grid', placeItems: 'center', gap: 8, borderRadius: 24, border: '1.5px dashed rgba(255,255,255,.16)', color: 'var(--mut)', minHeight: 150, cursor: 'pointer' }}>
                <span className="glyph" style={hue(h)}>{I('Plus', 17, { sw: 2.2 })}</span><span style={{ fontSize: 11.5, fontWeight: 600 }}>link {g}</span>
              </div>}
            </div>
          </div>
        ))}
        <div className="banner" style={{ ...hue('butter'), marginTop: 6 }}>
          <span className="glyph sm">{I('Card', 15)}</span>
          <div><div className="bt">meridian platinum expires in 40 days</div><div className="bs">two subscriptions charge it. update the card before dec 26 so nothing bounces.</div></div>
          <div className="rowx g8" style={{ marginLeft: 'auto' }}><button className="btn sm hued" style={hue('butter')}>update card</button><button className="btn-ghost">remind me</button></div>
        </div>
      </Demo>
    </Sec>
  );
}

Object.assign(window, { SecAccounts, PM, AcctCard });
