// 17–18 · app chrome & overlays
const { useState } = React;

const DOCKI = [['Home', 'overview'], ['Receipt', 'activity'], ['Wallet', 'accounts'], ['TrendUp', 'investing'], ['Target', 'goals']];

function SecChrome() {
  const [act, setAct] = useState(0);
  return (
    <Sec id="chrome" n="18" title="app chrome" sub="The frame around everything: a floating dock on the left, a search-first top bar, and a hero that leads with one enormous number. None of it touches the edge of the window — the whole app floats on the plum ground.">
      <div className="g2">
        <Demo cap="dock · fixed left, 68px, blob-active">
          <div className="rowx g20" style={{ alignItems: 'flex-start' }}>
            <nav className="dock" style={{ position: 'relative', left: 0, top: 0, transform: 'none', backdropFilter: 'none', background: 'var(--card-solid)' }}>
              <div className="logo">k</div>
              {DOCKI.map(([ic, tip], i) => <div key={tip} className={'dbtn' + (act === i ? ' on' : '')} data-tip={tip} onClick={() => setAct(i)}>{I(ic, 18)}</div>)}
              <hr />
              <div className="dbtn" data-tip="settings">{I('Cog', 18)}</div>
              <div className="ava" data-tip="maya iyer">MI</div>
            </nav>
            <div className="specs" style={{ paddingTop: 6 }}>
              <div><b>width</b> 68 · radius 34 · blurred 72% card fill</div>
              <div><b>logo</b> blobby, always the live accent</div>
              <div><b>item</b> 44px, --mut → --ink on hover, lifts 3px</div>
              <div><b>active</b> accent fill + blob radius + glow</div>
              <div><b>tooltip</b> to the right, 12px out, slides in</div>
              <div><b>avatar</b> pink→lav gradient, rotates on hover</div>
            </div>
          </div>
        </Demo>
        <div className="colx">
          <Demo cap="top bar">
            <header className="top" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
              <div className="wordmark">kanakku<span className="star">✦</span></div>
              <label className="search" style={{ width: 200 }}>{I('Search', 15)}<input placeholder="find anything…" /><span className="kbd">⌘K</span></label>
              <div className="grow"></div>
              <button className="pill">{I('Calendar', 14)}november</button>
              <button className="iconbtn">{I('Bell', 16)}<span className="dot"></span></button>
              <button className="btn">{I('Plus', 15, { sw: 2.2 })}add money thing</button>
            </header>
          </Demo>
          <Demo cap="page header · deeper pages">
            <div className="crumbs" style={{ marginBottom: 12 }}>accounts {I('Chevron', 12)} <b>Everyday checking</b></div>
            <div className="rowx" style={{ justifyContent: 'space-between' }}>
              <div><div style={{ fontFamily: 'var(--disp)', fontWeight: 600, fontSize: 22 }}>Everyday checking</div><div className="wsub">First Horizon ·· 3021 · synced 2 min ago</div></div>
              <div className="rowx g8"><button className="btn-ghost lg">{I('Download', 13)}export</button><button className="iconbtn">{I('More', 16)}</button></div>
            </div>
          </Demo>
        </div>
      </div>

      <Sub t="hero" note="greeting, the number, stickers, quick actions" />
      <Demo cls="solid">
        <section className="hero" style={{ marginBottom: 0 }}>
          <div>
            <div className="hey">hey <b>maya</b> — tuesday nov 25 · your money's in a great mood</div>
            <div className="big-num">$84,296<span style={{ fontSize: '0.42em', opacity: .75 }}>.40</span></div>
            <div className="stickers">
              <span className="sticker" style={{ '--sc': H.lime.c, '--si': H.lime.ink, '--rot': '-2deg' }}>↑ $5,084 this month</span>
              <span className="sticker" style={{ '--sc': H.pink.c, '--si': H.pink.ink, '--rot': '1.5deg' }}>best month all year</span>
            </div>
          </div>
          <div className="qa">
            {[['Send', 'send', 'aqua'], ['Plus', 'top up', 'lime'], ['Receipt', 'scan', 'butter']].map(([ic, l, h]) => (
              <button key={l} className="qact"><span className="bub" style={{ '--qb': H[h].c, '--qi': H[h].ink }}>{I(ic, 19)}</span>{l}</button>
            ))}
          </div>
        </section>
      </Demo>
      <div className="g3" style={{ marginTop: 16 }}>
        <Demo cap="filter bar" cls="tight">
          <div className="rowx g8"><span className="chipx on">{I('Check', 12, { sw: 2.6 })}november</span><span className="chipx">all accounts</span><span className="chipx tone" style={hue('lime')}>groceries<i className="x">{I('Close', 12, { sw: 2.4 })}</i></span><span className="chipx dash">{I('Filter', 12)}add filter</span></div>
        </Demo>
        <Demo cap="wizard steps" cls="tight">
          <div className="stepline">
            <span className="sp2 done"><span className="sn">{I('Check', 12, { sw: 3 })}</span>amount</span><span className="link"></span>
            <span className="sp2 now"><span className="sn">2</span>category</span><span className="link"></span>
            <span className="sp2"><span className="sn">3</span>done</span>
          </div>
        </Demo>
        <Demo cap="sign-off" cls="tight">
          <div className="signoff" style={{ marginTop: 0 }}><span className="sp">✦</span><span>that's the whole picture — go be great</span><span className="sp">✦</span></div>
        </Demo>
      </div>
    </Sec>
  );
}

function SecOverlays() {
  const [open, setOpen] = useState('modal');
  return (
    <Sec id="overlays" n="19" title="overlays" sub="Everything on top of the page shares one recipe: solid --card-solid fill (never translucent — the orbs would show through), 1px line, deep shadow, and a .2s pop-in that overshoots. The scrim is plum-black at 62% with a 3px blur.">
      <div className="rowx g8" style={{ marginBottom: 14 }}>
        {['modal', 'confirm', 'sheet', 'drawer', 'command'].map((k) => <button key={k} className={'chipx' + (open === k ? ' on' : '')} onClick={() => setOpen(k)}>{k}</button>)}
      </div>
      <Stage h={430}>
        <div style={{ padding: 20, opacity: .5, filter: 'blur(.4px)' }}>
          <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 16 }}><div className="wordmark">kanakku<span className="star">✦</span></div><button className="btn sm">{I('Plus', 13, { sw: 2.2 })}add</button></div>
          <div className="g2">{DS.TRANSACTIONS.slice(0, 4).map((t) => <Txn key={t.name} t={t} />)}</div>
        </div>
        <div className="scrim">
          {open === 'modal' && (
            <div className="modal" style={{ animation: 'popIn .25s var(--bounce) both' }}>
              <div className="mh"><div><div className="mt">add an expense</div><div className="ms">it'll land in november</div></div><button className="iconbtn" style={{ width: 30, height: 30 }}>{I('Close', 14)}</button></div>
              <div className="money" style={{ marginBottom: 14 }}><span className="cur">$</span><input defaultValue="148.32" /><span className="side" style={{ color: 'var(--coral)' }}>out</span></div>
              <div className="colx" style={{ gap: 12 }}>
                <label className="field"><span className="lab">merchant</span><div className="inp"><span className="ic">{I('Cart', 15)}</span><input defaultValue="Whole Foods" /></div></label>
                <div className="rowx g8">{[['groceries', 'Cart', 'lime', 1], ['dining', 'Coffee', 'coral', 0], ['fun', 'Film', 'pink', 0]].map(([c, ic, h, on]) => (
                  <button key={c} className={'chipx' + (on ? ' on' : '')} style={on ? null : hue(h)}>{I(ic, 12)}{c}</button>))}
                  <button className="chipx dash">{I('More', 12)}</button>
                </div>
              </div>
              <div className="mf"><button className="btn block">{I('Check', 15, { sw: 2.2 })}save it</button><button className="btn quiet">cancel</button></div>
            </div>
          )}
          {open === 'confirm' && (
            <div className="modal" style={{ maxWidth: 330, textAlign: 'center', animation: 'popIn .25s var(--bounce) both' }}>
              <span className="glyph xl" style={{ ...hue('coral'), margin: '4px auto 14px' }}>{I('Close', 26, { sw: 2 })}</span>
              <div className="mt" style={{ textAlign: 'center' }}>delete this expense?</div>
              <div className="ms" style={{ marginBottom: 4 }}>$148.32 at Whole Foods. we can't undo this one.</div>
              <div className="mf" style={{ justifyContent: 'center' }}><button className="btn quiet">keep it</button><button className="btn danger">delete</button></div>
            </div>
          )}
          {open === 'command' && (
            <div className="modal" style={{ maxWidth: 440, padding: 12, alignSelf: 'start', marginTop: 60, animation: 'popIn .25s var(--bounce) both' }}>
              <label className="search" style={{ width: '100%', height: 46, border: 0, background: 'transparent' }}>{I('Search', 17)}<input placeholder="type a merchant, amount or command…" autoFocus /><span className="kbd">esc</span></label>
              <div className="menu" style={{ width: '100%', border: 0, boxShadow: 'none', background: 'transparent', padding: '4px 0 0' }}>
                <div className="mlabel">jump to</div>
                <button>{I('Receipt', 15)}activity<span className="k">G then A</span></button>
                <button>{I('Target', 15)}goals<span className="k">G then G</span></button>
                <div className="sep"></div>
                <div className="mlabel">do</div>
                <button>{I('Plus', 15)}add an expense<span className="k">N</span></button>
                <button>{I('Download', 15)}export november as csv</button>
              </div>
            </div>
          )}
        </div>
        {open === 'sheet' && (
          <div className="sheet" style={{ animation: 'riseSheet .3s var(--bounce) both' }}>
            <div className="grab"></div>
            <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 14 }}><div className="mt" style={{ fontFamily: 'var(--disp)', fontSize: 15 }}>categorize 3 expenses</div><button className="iconbtn" style={{ width: 30, height: 30 }}>{I('Close', 14)}</button></div>
            <div className="g6">{[['groceries', 'Cart', 'lime'], ['dining', 'Coffee', 'coral'], ['transport', 'Bolt', 'aqua'], ['fun', 'Film', 'pink'], ['subs', 'Music', 'lav'], ['bills', 'Sun', 'butter']].map(([c, ic, h]) => (
              <button key={c} className="tilepick" style={hue(h)}><span className="glyph">{I(ic, 18)}</span>{c}</button>))}</div>
          </div>
        )}
        {open === 'drawer' && (
          <div className="drawer" style={{ animation: 'slideIn .3s var(--bounce) both' }}>
            <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 18 }}><span className="lb">expense detail</span><button className="iconbtn" style={{ width: 30, height: 30 }}>{I('Close', 14)}</button></div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <span className="glyph xl" style={{ ...hue('lime'), margin: '0 auto 14px' }}>{I('Cart', 26)}</span>
              <div style={{ fontFamily: 'var(--disp)', fontSize: 26, fontWeight: 600 }}>−$148.32</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>Whole Foods</div>
              <div className="wsub">today, 6:42p · Everyday checking</div>
            </div>
            <div className="colx" style={{ gap: 10 }}>
              {[['category', <span className="cat-tag" style={{ ...hue('lime'), '--rot': '-1.5deg' }}>groceries</span>], ['note', 'weekly shop + party stuff'], ['status', <span className="chip up">cleared</span>]].map(([k, v], i) => (
                <div key={i} className="ccrow"><span>{k}</span><span style={{ color: 'var(--ink)', fontSize: 12.5 }}>{v}</span></div>
              ))}
            </div>
            <div className="rowx g8" style={{ marginTop: 20 }}><button className="btn sm">{I('Pencil', 13)}edit</button><button className="btn quiet sm">{I('Repeat', 13)}make recurring</button></div>
          </div>
        )}
      </Stage>

      <Sub t="menus & popovers" />
      <div className="g3">
        <Demo cap="dropdown menu">
          <div className="menu">
            <button>{I('Pencil', 15)}edit expense<span className="k">E</span></button>
            <button>{I('Tag', 15)}change category</button>
            <button>{I('Repeat', 15)}make recurring</button>
            <div className="sep"></div>
            <button className="danger">{I('Close', 15)}delete</button>
          </div>
        </Demo>
        <Demo cap="notification popover">
          <div className="notif-pop" style={{ position: 'relative', top: 0, width: '100%' }}>
            <h4>while you were out ✦</h4>
            {DS.NOTIFS.map((n) => <div key={n.t} className="notif" style={hue(n.h)}><span className="nic">{I(n.icon, 15)}</span><div><div className="nt">{n.t}</div><div className="ns">{n.s}</div></div></div>)}
          </div>
        </Demo>
        <Demo cap="rules">
          <div className="specs">
            <div><b>fill</b> --card-solid, never translucent</div>
            <div><b>radius</b> 30 modal · 20 menu · 30/30/0/0 sheet</div>
            <div><b>scrim</b> rgba(9,6,16,.62) + blur(3px)</div>
            <div><b>enter</b> popIn .2–.25s bounce; sheets slide from the bottom</div>
            <div><b>exit</b> esc, scrim click, or the ✕ — always all three</div>
            <div><b>focus</b> lands on the amount field, not the first tab stop</div>
            <div><b>max width</b> 392 modal · 440 command · 340 drawer</div>
          </div>
        </Demo>
      </div>
      <style>{`@keyframes riseSheet{from{transform:translateY(100%)}to{transform:none}}@keyframes slideIn{from{transform:translateX(100%)}to{transform:none}}`}</style>
    </Sec>
  );
}

Object.assign(window, { SecChrome, SecOverlays });
