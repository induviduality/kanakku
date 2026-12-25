// 06–08 · buttons, chips, inputs
const { useState } = React;

function SecButtons() {
  const [busy, setBusy] = useState(false);
  const [seg, setSeg] = useState('1m');
  const [grp, setGrp] = useState('all');
  return (
    <Sec id="buttons" n="06" title="buttons" sub="One primary per view — it glows, so two of them fight. Everything else steps down through tonal, outline, ghost and quiet. Height is the size token: 32 / 40 / 50.">
      <Sub t="hierarchy" />
      <Demo>
        <div className="rowx g20">
          <Item lb="primary · .btn"><button className="btn">{I('Plus', 15, { sw: 2.2 })}add expense</button></Item>
          <Item lb="tonal · .tonal"><button className="btn tonal">{I('Repeat', 14)}make recurring</button></Item>
          <Item lb="outline · .outline"><button className="btn outline">split with…</button></Item>
          <Item lb="ghost · .btn-ghost"><button className="btn-ghost lg">see all</button></Item>
          <Item lb="quiet · .quiet"><button className="btn quiet">skip</button></Item>
          <Item lb="danger · .danger"><button className="btn danger">{I('Close', 14, { sw: 2.2 })}delete</button></Item>
          <Item lb="link · .linkish"><button className="linkish">why is this here?</button></Item>
        </div>
      </Demo>

      <Sub t="hued primaries" note="for hue-owned surfaces only" />
      <Demo cls="tight">
        <div className="rowx g8">{HK.map((k) => <button key={k} className="btn hued sm" style={hue(k)}>{k} action</button>)}</div>
      </Demo>

      <Sub t="size & shape" />
      <div className="g2">
        <Demo cap="sizes">
          <div className="rowx tall">
            <Item lb="sm · 32"><button className="btn sm">{I('Plus', 12, { sw: 2.2 })}add</button></Item>
            <Item lb="md · 40 (default)"><button className="btn">{I('Plus', 15, { sw: 2.2 })}add money thing</button></Item>
            <Item lb="lg · 50"><button className="btn lg">{I('Plus', 17, { sw: 2.2 })}add money thing</button></Item>
            <Item lb="square"><button className="btn sq">{I('Plus', 16, { sw: 2.2 })}</button></Item>
          </div>
        </Demo>
        <Demo cap="icon-only & floating">
          <div className="rowx g20">
            <Item lb=".iconbtn"><button className="iconbtn">{I('Filter', 16)}</button></Item>
            <Item lb="with badge"><button className="iconbtn">{I('Bell', 16)}<span className="dot"></span></button></Item>
            <Item lb=".pill"><button className="pill">{I('Calendar', 14)}november</button></Item>
            <Item lb=".pill.on"><button className="pill on">{I('Check', 14, { sw: 2.4 })}cleared</button></Item>
            <Item lb=".fab"><button className="fab">{I('Plus', 22, { sw: 2.2 })}</button></Item>
          </div>
        </Demo>
      </div>

      <Sub t="states" note="hover lifts · press squashes · disabled goes quiet" />
      <Demo>
        <div className="rowx g20">
          <Item lb="rest"><button className="btn">save it</button></Item>
          <Item lb="hover"><button className="btn" style={{ transform: 'translateY(-2px)', boxShadow: '0 0 44px -4px color-mix(in srgb,var(--acc) calc(65% * var(--glow)),transparent)' }}>save it</button></Item>
          <Item lb="pressed"><button className="btn" style={{ transform: 'scale(.94)' }}>save it</button></Item>
          <Item lb="loading"><button className="btn" onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 1600); }}>{busy ? <span className="spin"></span> : I('Check', 15, { sw: 2.2 })}{busy ? 'saving…' : 'save it'}</button></Item>
          <Item lb="disabled"><button className="btn" disabled>save it</button></Item>
          <Item lb="ghost disabled"><button className="btn-ghost lg" disabled>see all</button></Item>
        </div>
      </Demo>

      <Sub t="groups" />
      <div className="g3">
        <Demo cap="segmented · .seg">
          <div className="colx">
            <div className="seg">{['1w', '1m', '6m', '1y'].map((r) => <button key={r} className={seg === r ? 'on' : ''} onClick={() => setSeg(r)}>{r}</button>)}</div>
            <div className="seg">{['spent', 'earned'].map((r) => <button key={r} className={seg === r ? 'on' : ''} onClick={() => setSeg(r)}>{r}</button>)}</div>
          </div>
          <div className="specs" style={{ marginTop: 12 }}>2–4 items · always one selected</div>
        </Demo>
        <Demo cap="toolbar · .bgroup">
          <div className="bgroup">
            {[['all', 'Grid'], ['in', 'ArrowDown'], ['out', 'ArrowUp']].map(([k, ic]) => (
              <button key={k} className={'btn-ghost' + (grp === k ? ' on' : '')} onClick={() => setGrp(k)}>{I(ic, 12)}{k}</button>
            ))}
          </div>
          <div className="rowx g8" style={{ marginTop: 12 }}>
            <div className="bgroup">{['Pencil', 'Tag', 'Repeat', 'More'].map((ic) => <button key={ic} className="iconbtn" style={{ width: 32, height: 32, border: 0, background: 'transparent' }}>{I(ic, 15)}</button>)}</div>
          </div>
        </Demo>
        <Demo cap="split · primary + menu">
          <div className="split"><button className="btn">{I('Download', 15)}export</button><button className="btn">{I('ChevronDown', 15)}</button></div>
          <div className="specs" style={{ marginTop: 12 }}>the caret opens a .menu</div>
        </Demo>
      </div>

      <Sub t="quick actions" note="the hero bubbles" />
      <Demo>
        <div className="qa">
          {[['Send', 'send', 'aqua'], ['Plus', 'top up', 'lime'], ['Receipt', 'scan', 'butter'], ['Repeat', 'transfer', 'lav'], ['Target', 'stash', 'pink']].map(([ic, l, h]) => (
            <button key={l} className="qact"><span className="bub" style={{ '--qb': H[h].c, '--qi': H[h].ink }}>{I(ic, 19)}</span>{l}</button>
          ))}
        </div>
      </Demo>
      <div style={{ marginTop: 18 }}>
        <DoDont
          yes={['One glowing primary per screen', 'Verb-first, lowercase labels: “add expense”, “split with…”', 'Icon on the left, 12–17px, matched to text size']}
          no={['A glowing primary inside a widget header — use ghost there', 'Sentence-case or Title Case labels', 'Danger buttons anywhere but a confirm step']} />
      </div>
    </Sec>
  );
}

const CATS = [['groceries', 'lime'], ['dining out', 'coral'], ['transport', 'aqua'], ['fun stuff', 'pink'], ['subs', 'lav'], ['utilities', 'butter']];

function SecChips() {
  const [on, setOn] = useState(['groceries']);
  const [drop, setDrop] = useState(['dining out', 'transport']);
  const tog = (c) => setOn((v) => v.includes(c) ? v.filter((x) => x !== c) : [...v, c]);
  return (
    <Sec id="chips" n="07" title="chips, tags & stickers" sub="Three families that look similar and mean different things. A chip states a fact, a tag classifies an entry, a sticker celebrates. Only stickers tilt and cast a hard shadow.">
      <Sub t="status chips" note="read-only facts" />
      <Demo>
        <div className="rowx g20">
          <Item lb=".chip.up"><span className="chip up">↑ 3.4% this month</span></Item>
          <Item lb=".chip.dn"><span className="chip dn">↓ 21% vs october</span></Item>
          <Item lb=".chip.neutral"><span className="chip neutral">pending</span></Item>
          <Item lb=".chip.warn"><span className="chip warn">over budget</span></Item>
          <Item lb=".chip.info"><span className="chip info">recurring</span></Item>
          <Item lb=".chip.tone"><span className="chip tone" style={hue('aqua')}>on pace</span></Item>
          <Item lb=".chip.solid"><span className="chip solid" style={hue('lime')}>cleared</span></Item>
          <Item lb="with dot"><span className="chip neutral" style={{ ...hue('butter'), gap: 6 }}><i className="sdot"></i>syncing</span></Item>
        </div>
      </Demo>

      <Sub t="category tags" note="one per entry · tilted −1.5°/+1.5° alternating" />
      <Demo>
        <div className="rowx g8">
          {CATS.map(([c, h], i) => <span key={c} className="cat-tag" style={{ ...hue(h), '--rot': (i % 2 ? 1.5 : -1.5) + 'deg' }}>{c}</span>)}
          <span className="cat-tag" style={{ ...hue('lime'), '--rot': '-1.5deg' }}>money in!</span>
          <span className="cat-tag" style={{ ...hue('pink'), '--rot': '1.5deg' }}>travel ✈</span>
          <span className="chipx dash">{I('Plus', 12)}new category</span>
        </div>
      </Demo>

      <Sub t="interactive chips" note="filters, pickers, removables" />
      <div className="g3">
        <Demo cap="toggle / filter">
          <div className="rowx g8">
            {CATS.slice(0, 4).map(([c, h]) => (
              <button key={c} className={'chipx' + (on.includes(c) ? ' on' : '')} onClick={() => tog(c)}>
                {on.includes(c) && I('Check', 12, { sw: 2.6 })}{c}
              </button>
            ))}
          </div>
        </Demo>
        <Demo cap="removable">
          <div className="rowx g8">
            {drop.map((c) => (
              <span key={c} className="chipx tone" style={hue(CATS.find((x) => x[0] === c)[1])}>{c}<i className="x" onClick={() => setDrop(drop.filter((x) => x !== c))} style={{ cursor: 'pointer' }}>{I('Close', 12, { sw: 2.4 })}</i></span>
            ))}
            <span className="chipx dash">{I('Filter', 12)}add filter</span>
          </div>
        </Demo>
        <Demo cap="legend · .dpill">
          <div className="rowx g8">
            {CATS.slice(0, 3).map(([c, h], i) => <span key={c} className="dpill" style={hue(h)}><i></i>{c}<span className="dv">{mm([482, 318, 156][i])}</span></span>)}
          </div>
        </Demo>
      </div>

      <Sub t="stickers" note="celebration only — max two on screen" />
      <Demo>
        <div className="rowx g20">
          {HK.map((k, i) => (
            <span key={k} className="sticker" style={{ '--sc': H[k].c, '--si': H[k].ink, '--rot': (i % 2 ? 1.6 : -2) + 'deg' }}>
              {['↑ $5,084 this month', 'best month all year', 'goal hit early', '50% saved!', '12,480 pts', 'streak: 6 weeks'][i]}
            </span>
          ))}
        </div>
      </Demo>

      <Sub t="ambient bits" />
      <div className="g3">
        <Demo cap="ticker chip · .tk"><span className="tk" style={{ '--tc': H.lime.c }}><i></i>savings rate hit 50% — a personal best</span></Demo>
        <Demo cap="dashed footchip"><div className="footchip">{I('Calendar', 14)}<span>next up: <b>rent</b> · dec 1</span><span className="fv">$2,150</span></div></Demo>
        <Demo cap="keyboard hint"><div className="rowx g8"><span className="kbd">⌘K</span><span className="kbd">⌫</span><span className="kbd">esc</span><span className="specs">used in search and menus</span></div></Demo>
      </div>
    </Sec>
  );
}

function SecInputs() {
  const [amt, setAmt] = useState('148.32');
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(3);
  const [cap, setCap] = useState(700);
  const [bad, setBad] = useState('four hundred');
  return (
    <Sec id="inputs" n="08" title="inputs" sub="Fields are 44px tall with a 16px radius and a 1.5px border that turns accent on focus with a 3px halo. The amount field is the exception — money deserves display type at 38px.">
      <Sub t="text fields" />
      <div className="g4">
        <Demo cap="default" cls="tight">
          <label className="field"><span className="lab">merchant</span>
            <div className="inp"><input defaultValue="Whole Foods" /></div>
            <span className="hint">we'll remember the category</span></label>
        </Demo>
        <Demo cap="with icon + suffix" cls="tight">
          <label className="field"><span className="lab">note</span>
            <div className="inp"><span className="ic">{I('Pencil', 15)}</span><input placeholder="what was it for?" value={note} onChange={(e) => setNote(e.target.value)} maxLength={40} /><span className="suf">{note.length}/40</span></div></label>
        </Demo>
        <Demo cap="error" cls="tight">
          <label className="field"><span className="lab">amount <span className="req">*</span></span>
            <div className="inp bad"><span className="pre">$</span><input value={bad} onChange={(e) => setBad(e.target.value)} /></div>
            <span className="bad-t">{I('Close', 12, { sw: 2.6 })}numbers only, please</span></label>
        </Demo>
        <Demo cap="disabled / read-only" cls="tight">
          <label className="field"><span className="lab">account</span>
            <div className="inp off"><span className="ic">{I('Wallet', 15)}</span><input defaultValue="Everyday checking" readOnly /></div>
            <span className="hint">set by the import</span></label>
        </Demo>
      </div>

      <Sub t="the amount field" note="the most important control in the product" />
      <div className="g3">
        <Demo cap="expense">
          <div className="money"><span className="cur">$</span><input value={amt} onChange={(e) => setAmt(e.target.value)} /><span className="side" style={{ color: 'var(--coral)' }}>out</span></div>
        </Demo>
        <Demo cap="income">
          <div className="money" style={{ borderColor: 'color-mix(in srgb,var(--lime) 45%,transparent)' }}><span className="cur">$</span><input defaultValue="6,240.00" /><span className="side" style={{ color: 'var(--lime)' }}>in</span></div>
        </Demo>
        <Demo cap="empty">
          <div className="money"><span className="cur">$</span><input placeholder="0.00" /><span className="side">usd</span></div>
        </Demo>
      </div>

      <Sub t="other controls" />
      <div className="g4">
        <Demo cap="search · .search" cls="tight"><label className="search" style={{ width: '100%' }}>{I('Search', 15)}<input placeholder="find anything…" /><span className="kbd">⌘K</span></label></Demo>
        <Demo cap="select" cls="tight">
          <div className="sel"><select defaultValue="groceries">{CATS.map(([c]) => <option key={c}>{c}</option>)}</select><span className="cv">{I('ChevronDown', 15)}</span></div>
        </Demo>
        <Demo cap="stepper" cls="tight">
          <div className="step"><button onClick={() => setQty(Math.max(1, qty - 1))}>{I('Close', 13, { sw: 2.4, style: { transform: 'rotate(45deg)' } })}</button><span className="val">{qty}</span><button onClick={() => setQty(qty + 1)}>{I('Plus', 13, { sw: 2.4 })}</button></div>
          <div className="specs" style={{ marginTop: 10 }}>split n ways</div>
        </Demo>
        <Demo cap="date pill" cls="tight">
          <div className="rowx g8"><button className="pill">{I('Calendar', 14)}nov 25</button><button className="pill sm">today</button></div>
        </Demo>
      </div>

      <div className="g2" style={{ marginTop: 18 }}>
        <Demo cap="slider — budget cap">
          <div className="rowx" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <span className="lb">monthly cap</span><span style={{ fontFamily: 'var(--disp)', fontSize: 16 }}>{mm(cap)}</span>
          </div>
          <input className="rng" type="range" min="100" max="1500" step="25" value={cap} onChange={(e) => setCap(+e.target.value)}
            style={{ background: `linear-gradient(90deg, var(--acc) ${(cap - 100) / 14}%, rgba(255,255,255,.08) ${(cap - 100) / 14}%)` }} />
          <div className="rowx" style={{ justifyContent: 'space-between', marginTop: 8 }}><span className="lb">$100</span><span className="lb">$1,500</span></div>
        </Demo>
        <Demo cap="textarea">
          <label className="field"><span className="lab">what happened?</span>
            <div className="inp area"><textarea rows={4} placeholder="birthday dinner for priya — splitting with 3 people, they'll venmo me back sunday" /></div></label>
        </Demo>
      </div>
      <Toks list={['height 44 · radius 16 · border 1.5', 'focus ring 3px @ 16% accent', 'label 11.5/700 --mut', 'hint 11 --faint', 'error --coral']} />
    </Sec>
  );
}

Object.assign(window, { SecButtons, SecChips, SecInputs });
