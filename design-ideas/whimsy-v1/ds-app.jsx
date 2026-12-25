// Kanakku design system — page shell. One file drives all four chapters.
const { useState, useEffect } = React;

const PRINCIPLES = [
  ['one big number', 'Every screen leads with the single fact that matters, in display type, and lets everything else be small.', 'Sparkle', 'lime'],
  ['hue means something', 'Six candy colors, each with a job. A widget picks one and everything inside it agrees.', 'Heart', 'pink'],
  ['nothing sits square', 'Blobs, tilts, pills and dashes. The 12-column grid is strict — you just never see it.', 'Leaf', 'aqua'],
  ['celebrate, never scold', 'Money is stressful enough. A blown budget gets a shrug and a suggestion, not a red alarm.', 'Sun', 'butter'],
];

function Rail({ page, on }) {
  const href = (s) => (s.pg === page ? '' : PAGES[s.pg].file) + '#' + s.id;
  return (
    <nav className="ds-rail">
      <div className="brand">
        <div className="lg">k</div>
        <div><div className="bt">kanakku</div><div className="bs">design system</div></div>
      </div>
      <div className="ds-nav">
        <a href={page === 'index' ? '#top' : PAGES.index.file + '#top'} className={on === 'top' ? 'on' : ''}><span className="n">00</span>overview</a>
        {NAV.map((s, i) => s.grp
          ? <div className="grp" key={'g' + i}>{s.grp}</div>
          : <a key={s.id} href={href(s)} className={on === s.id ? 'on' : ''}><span className="n">{s.n}</span>{s.t}</a>)}
      </div>
    </nav>
  );
}

function Chapters({ page }) {
  return (
    <div className="rowx g8" style={{ marginBottom: 26 }}>
      {PORDER.map((k) => (
        <a key={k} href={PAGES[k].file} className={'chipx' + (k === page ? ' on' : '')} style={{ textDecoration: 'none' }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10, opacity: .65 }}>{PAGES[k].ch}</span>{PAGES[k].t}
        </a>
      ))}
    </div>
  );
}

const ACC_INK = { '#C8F55A': '#1A2205', '#FF8FD8': '#2A0B1F', '#5FE8CE': '#06201A', '#FFD86B': '#241A03', '#B79CFF': '#191033' };

const THEMES = {
  'night candy': '#C8F55A',
  'ultraviolet': '#B79CFF',
  'deep sea': '#5FE8CE',
  'espresso': '#FFD86B',
  'bubblegum': '#FF8FD8',
};

function DSPage({ page }) {
  const P = PAGES[page];
  const secs = P.secs.map((n) => window[n]).filter(Boolean);
  const on = useSpy(['top', ...NAV.filter((s) => s.pg === page).map((s) => s.id)]);
  const [tw, setTw] = useTweaks({ theme: 'night candy', accent: '#C8F55A', glow: 100, orbs: true });
  const next = PORDER[PORDER.indexOf(page) + 1];
  const first = React.useRef(true);

  useEffect(() => {
    document.body.dataset.theme = tw.theme;
    if (first.current) { first.current = false; return; }
    setTw('accent', THEMES[tw.theme]);
  }, [tw.theme]);

  useEffect(() => {
    window.KANAKKU_SET_THEME = (t) => setTw('theme', t);
    return () => { delete window.KANAKKU_SET_THEME; };
  }, []);

  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--acc', tw.accent);
    r.setProperty('--acc-ink', ACC_INK[tw.accent] || '#120E1A');
    r.setProperty('--glow', String(tw.glow / 100));
  }, [tw.accent, tw.glow]);
  useEffect(() => { document.body.classList.toggle('no-orbs', !tw.orbs); }, [tw.orbs]);

  return (
    <>
      <Rail page={page} on={on} />
      <div className="ds-main">
        <header className="ds-hero rise" id="top" data-screen-label={P.t}>
          <div className="eyebrow">kanakku ✦ design system · chapter {P.ch} of 04</div>
          <h1>{page === 'index' ? 'money, but fun' : P.t}</h1>
          <p>{page === 'index'
            ? 'Kanakku is an expense tracker that behaves like a toy and adds up like a ledger. This is the whole kit: the tokens underneath, every component and its variants, and the rules for what happens when you put them next to each other.'
            : P.s.charAt(0).toUpperCase() + P.s.slice(1) + '.'}</p>
          <Chapters page={page} />
          {page === 'index' && (
            <>
              <div className="rowx g8" style={{ marginBottom: 26 }}>
                <span className="sticker" style={{ '--sc': H.lime.c, '--si': H.lime.ink, '--rot': '-2deg' }}>21 sections</span>
                <span className="sticker" style={{ '--sc': H.aqua.c, '--si': H.aqua.ink, '--rot': '1.4deg' }}>6 hues</span>
                <span className="sticker" style={{ '--sc': H.pink.c, '--si': H.pink.ink, '--rot': '-1deg' }}>43 icons</span>
                <span className="sticker" style={{ '--sc': H.butter.c, '--si': H.butter.ink, '--rot': '1.8deg' }}>2 typefaces</span>
              </div>
              <div className="g4">
                {PRINCIPLES.map(([t, s, ic, h], i) => (
                  <div key={t} className={'w rise d' + (i + 1)} style={{ ...hue(h), '--wc': H[h].c, padding: 20, borderRadius: i % 2 ? '46px 22px 46px 22px' : 30 }}>
                    <span className="glyph lg" style={{ marginBottom: 13 }}>{I(ic, 22)}</span>
                    <div style={{ fontFamily: 'var(--disp)', fontWeight: 500, fontSize: 14 }}>{t}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--mut)', marginTop: 7, lineHeight: 1.5 }}>{s}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </header>

        {secs.map((S, i) => <S key={i} />)}

        <div className="rowx" style={{ justifyContent: 'center', marginTop: 60 }}>
          {next
            ? <a href={PAGES[next].file} className="btn lg" style={{ textDecoration: 'none' }}>chapter {PAGES[next].ch} · {PAGES[next].t}{I('ArrowUpRight', 16)}</a>
            : <a href={PAGES.index.file} className="btn lg" style={{ textDecoration: 'none' }}>{I('Home', 16)}back to the start</a>}
        </div>
        <div className="signoff" style={{ marginTop: 34 }}>
          <span className="sp">✦</span><span>that's the whole system — go build something fun</span><span className="sp">✦</span>
        </div>
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection label="vibe">
          <TweakSelect label="theme" value={tw.theme} options={Object.keys(THEMES)} onChange={(v) => setTw('theme', v)} />
          <TweakColor label="accent" value={tw.accent} options={['#C8F55A', '#FF8FD8', '#5FE8CE', '#FFD86B', '#B79CFF']} onChange={(v) => setTw('accent', v)} />
          <TweakSlider label="glow intensity" min={0} max={150} step={5} unit="%" value={tw.glow} onChange={(v) => setTw('glow', v)} />
          <TweakToggle label="floating orbs" value={tw.orbs} onChange={(v) => setTw('orbs', v)} />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

const rootEl = document.getElementById('root');
ReactDOM.createRoot(rootEl).render(<DSPage page={rootEl.dataset.page || 'index'} />);
