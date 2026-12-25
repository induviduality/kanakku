// 01–05 · foundations
const SURF = [
  ['--bg', '#120E1A', 'page floor'], ['--bg2', '#191226', 'inset wells, stages'],
  ['--card-solid', '#1E1730', 'popovers, modals, menus'], ['--card', 'rgba(255,255,255,.045)', 'widget fill (over bg)'],
  ['--line', 'rgba(255,255,255,.09)', 'borders'], ['--line-soft', 'rgba(255,255,255,.06)', 'row dividers'],
];
const INKS = [['--ink', '#F4F0FF', 'headings, amounts'], ['--mut', '#A99EC2', 'body, secondary'], ['--faint', '#6E6488', 'captions, axes, meta']];
const THEME_CARDS = [
  { n: 'night candy', bg: '#120E1A', acc: '#C8F55A', ink: '#F4F0FF', mut: '#A99EC2', d: 'plum black, lime glow. the default.', orbs: ['#C8F55A', '#B79CFF', '#FF8FD8'] },
  { n: 'ultraviolet', bg: '#09050F', acc: '#B79CFF', ink: '#F2ECFF', mut: '#AB9DD4', d: 'purple on near-black. late-night mode.', orbs: ['#9B7BFF', '#B79CFF', '#FF8FD8'] },
  { n: 'deep sea', bg: '#04111A', acc: '#5FE8CE', ink: '#E9FBF7', mut: '#93B9B7', d: 'cold navy, mint accent. very calm.', orbs: ['#5FE8CE', '#4FA8FF', '#C8F55A'] },
  { n: 'espresso', bg: '#140F0A', acc: '#FFD86B', ink: '#FBF2E4', mut: '#C4AF94', d: 'warm brown-black, butter accent.', orbs: ['#FFD86B', '#FF6E5E', '#C8F55A'] },
  { n: 'bubblegum', bg: '#140713', acc: '#FF8FD8', ink: '#FCEDF8', mut: '#D2A6C7', d: 'magenta ink-black. the loud one.', orbs: ['#FF8FD8', '#B79CFF', '#5FE8CE'] },
];
const HUE_USE = {
  lime: ['money in, wins, savings', 'primary accent · default'],
  coral: ['money out, over budget, destructive', 'never for plain negatives'],
  lav: ['investing, long-horizon, neutral info', 'the "quiet" hue'],
  aqua: ['accounts, goals, transfers', 'pairs with lime'],
  butter: ['rewards, points, warnings, utilities', 'high value on dark'],
  pink: ['fun stuff, travel, celebration', 'use sparingly — it shouts'],
};

function SecColor() {
  const [th, setTh] = React.useState(document.body.dataset.theme || 'night candy');
  React.useEffect(() => {
    const mo = new MutationObserver(() => setTh(document.body.dataset.theme || 'night candy'));
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  const pick = (t) => { setTh(t); if (window.KANAKKU_SET_THEME) window.KANAKKU_SET_THEME(t); };
  return (
    <Sec id="color" n="01" title="color" sub="One near-black plum ground, three ink levels, six candy hues. Hue is never decoration — every hue carries a meaning, and a component picks exactly one via the --hs / --hc / --hi trio.">
      <Sub t="ground & ink" note="the only two ramps" />
      <div className="g2">
        <Demo cap="surfaces">
          <div className="ramp">{SURF.slice(0, 4).map(([k, v]) => <div key={k} style={{ background: v.startsWith('rgba') ? '#1E1730' : v }}>{k.replace('--', '')}</div>)}</div>
          <div className="specs" style={{ marginTop: 14 }}>{SURF.map(([k, v, u]) => <div key={k}><b>{k}</b> {v} — {u}</div>)}</div>
        </Demo>
        <Demo cap="ink">
          <div className="colx" style={{ gap: 10 }}>
            {INKS.map(([k, v, u]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ color: v, fontSize: 19, fontWeight: 700, width: 128, fontFamily: 'var(--disp)' }}>$4,208.10</span>
                <span className="specs"><b>{k}</b> {v} — {u}</span>
              </div>
            ))}
          </div>
          <Note>Never use pure white. --ink is violet-tinted so it sits on the plum ground without buzzing.</Note>
        </Demo>
      </div>

      <Sub t="candy hues" note="6 hues × 3 roles" />
      <div className="g6">
        {HK.map((k) => (
          <div key={k} className="sw-card" style={hue(k)}>
            <div className="chip-face" style={{ background: H[k].c }}></div>
            <div style={{ height: 26, background: H[k].soft }}></div>
            <div className="meta">
              <div className="nm">{k}</div>
              <div className="hx">{H[k].c}</div>
              <div className="use">{HUE_USE[k][0]}</div>
            </div>
          </div>
        ))}
      </div>
      <Toks list={['--hc  solid hue', '--hs  13–14% tint', '--hi  ink on hue', '--acc  live accent', '--acc-ink  ink on accent']} />

      <Sub t="how a hue is applied" />
      <div className="g4">
        <Demo cap="tint + hue" cls="tight"><div style={hue('aqua')}><span className="chip tone">on track</span></div><div className="specs" style={{ marginTop: 10 }}>bg --hs · text --hc</div></Demo>
        <Demo cap="solid + ink" cls="tight"><div style={hue('aqua')}><span className="chip solid">on track</span></div><div className="specs" style={{ marginTop: 10 }}>bg --hc · text --hi</div></Demo>
        <Demo cap="glyph" cls="tight"><div style={hue('aqua')}><span className="glyph">{I('Vault', 17)}</span></div><div className="specs" style={{ marginTop: 10 }}>tile --hs · icon --hc</div></Demo>
        <Demo cap="glow" cls="tight"><div style={hue('aqua')}><span className="glyph solid" style={{ boxShadow: '0 0 26px -2px color-mix(in srgb, var(--hc) calc(65% * var(--glow)), transparent)' }}>{I('Vault', 17)}</span></div><div className="specs" style={{ marginTop: 10 }}>shadow × --glow</div></Demo>
      </div>

      <Sub t="themes" note="the ground moves · the candy stays" />
      <p className="sec-s" style={{ margin: '0 0 14px' }}>Five grounds share one hue set. A theme re-tunes surfaces, ink, accent and the drifting orbs — it never touches the six candy hues, so a lime number means money in wherever you are. Click one to try it, or open Tweaks.</p>
      <div className="g5">
        {THEME_CARDS.map((t) => (
          <div key={t.n} className={'theme-card' + (th === t.n ? ' on' : '')} onClick={() => pick(t.n)}
            style={{ '--tc-bg': t.bg, '--tc-acc': t.acc, '--tc-ink': t.ink, '--tc-mut': t.mut }}>
            <div className="tname">{t.n}</div>
            <div className="tuse">{t.d}</div>
            <div className="tdots">{t.orbs.map((o) => <i key={o} style={{ background: o }}></i>)}</div>
            <div className="tbar"></div>
          </div>
        ))}
      </div>

      <Sub t="semantics" />
      <Demo>
        <div className="g3">
          {HK.map((k) => (
            <div key={k} style={{ ...hue(k), display: 'flex', gap: 11, alignItems: 'flex-start' }}>
              <span className="sdot" style={{ marginTop: 6 }}></span>
              <div><div style={{ fontSize: 12.5, fontWeight: 700 }}>{k}</div><div style={{ fontSize: 11.5, color: 'var(--mut)', lineHeight: 1.45 }}>{HUE_USE[k][0]}. {HUE_USE[k][1]}.</div></div>
            </div>
          ))}
        </div>
      </Demo>
      <div style={{ marginTop: 18 }}>
        <DoDont
          yes={['Let one hue own a widget — border, dot, chart, chips all agree', 'Use lime for anything that made the user money', 'Keep tints at 13–14% so text stays legible']}
          no={['Mix three hues inside one card', 'Use coral for a negative number that is simply a normal expense', 'Introduce a hue outside the six']} />
      </div>
    </Sec>
  );
}

const TYPE_ROWS = [
  ['Unbounded 600 · clamp(42–68)/1.06 · -0.02em', '$84,296', 40, 'disp', 600],
  ['Unbounded 600 · 27/1.1 · -0.015em', 'where it went', 27, 'disp', 600],
  ['Unbounded 500 · 14.5', 'the envelopes', 14.5, 'disp', 500],
  ['Unbounded 500 · 13 — all money', '−$148.32', 13, 'disp', 500],
  ['Outfit 600 · 13.5 — row titles', 'Whole Foods', 13.5, 'body', 600],
  ['Outfit 500 · 13 — body copy', 'You keep 50¢ of every $1 you earn.', 13, 'body', 500],
  ['Outfit 700 · 11.5 — labels, chips', 'best month all year', 11.5, 'body', 700],
  ['Outfit 500 · 11.5 — meta, captions', 'today, 6:42p', 11.5, 'body', 500],
  ['DM Mono 400 · 10.5 — specs only', '--acc-ink: #1A2205', 10.5, 'mono', 400],
];

function SecType() {
  return (
    <Sec id="type" n="02" title="typography" sub="Unbounded carries display and every number. Outfit carries every word of interface copy. DM Mono is documentation-only — it never ships inside the product.">
      <Demo>
        {TYPE_ROWS.map(([spec, sample, size, fam, w]) => (
          <div className="type-row" key={spec}>
            <div className="tspec">{spec}</div>
            <div className="tsample" style={{ fontFamily: `var(--${fam})`, fontSize: size, fontWeight: w, letterSpacing: size > 26 ? '-0.02em' : 0, lineHeight: 1.15 }}>{sample}</div>
          </div>
        ))}
      </Demo>
      <div className="g2" style={{ marginTop: 18 }}>
        <Demo cap="numbers are a material">
          <div style={{ fontFamily: 'var(--disp)', fontWeight: 600, fontSize: 46, letterSpacing: '-0.02em', background: 'linear-gradient(94deg,var(--acc) 5%,var(--aqua) 48%,var(--lav) 95%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            $84,296<span style={{ fontSize: '0.42em', opacity: .75 }}>.40</span>
          </div>
          <div className="specs" style={{ marginTop: 8 }}>hero only · cents drop to 42% · gradient runs acc → aqua → lav</div>
        </Demo>
        <Demo cap="casing">
          <div className="colx" style={{ gap: 9 }}>
            <div style={{ fontFamily: 'var(--disp)', fontSize: 15 }}>dreams in progress</div>
            <div style={{ fontSize: 12.5, color: 'var(--mut)' }}>Interface chrome is lowercase — titles, buttons, nav, chips.</div>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 6 }}>Whole Foods · Iceland trip</div>
            <div style={{ fontSize: 12.5, color: 'var(--mut)' }}>User and merchant data keeps its real casing. Always.</div>
          </div>
        </Demo>
      </div>
      <Toks list={["--disp  'Unbounded'", "--body  'Outfit'", "--mono  'DM Mono'", '.num  disp/500 for tabular money']} />
    </Sec>
  );
}

const RADII = [
  ['blob', '46% 54% 50% 50% / 54% 46% 54% 46%', 'logo, active nav, glyphs, fab'],
  ['999px', 'pill', 'buttons, chips, pills, bars'],
  ['30px', 'widget', 'the standard card'],
  ['46px 22px', 'r-alt / r-alt2', 'every 3rd card, alternating'],
  ['24px', 'goal card, money input', 'nested inside widgets'],
  ['16px', 'inputs, rows', 'anything you can type in'],
  ['13px', 'square glyph, menu item', 'the smallest radius we use'],
];

function SecShape() {
  return (
    <Sec id="shape" n="03" title="shape & depth" sub="Nothing in Kanakku is a hard rectangle. Radius scales with the element's size, and the biggest, friendliest containers get an organic blob that breathes.">
      <Sub t="radius scale" />
      <div className="g4">
        {RADII.map(([n, v, u]) => (
          <Demo key={n} cap={n} cls="tight">
            <div className="shape-box" style={{ borderRadius: n === 'blob' ? v : n === '46px 22px' ? '46px 22px 46px 22px' : n }}></div>
            <div className="specs" style={{ marginTop: 10 }}>{u}</div>
          </Demo>
        ))}
      </div>
      <Note>The blob is animated, not static — <code style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>@keyframes blobby</code> morphs it over 8s. On hover it snaps to a perfect circle. That single trick is most of the personality.</Note>

      <Sub t="elevation" note="shadow carries weight · glow carries life" />
      <div className="g4">
        <Demo cap="flat / resting" cls="tight"><div className="shape-box" style={{ borderRadius: 22 }}></div><div className="specs" style={{ marginTop: 10 }}>border only</div></Demo>
        <Demo cap="lifted (card hover)" cls="tight"><div className="shape-box" style={{ borderRadius: 22, boxShadow: '0 24px 50px -24px rgba(0,0,0,.7)' }}></div><div className="specs" style={{ marginTop: 10 }}>0 24 50 -24 / .7</div></Demo>
        <Demo cap="floating (popover)" cls="tight"><div className="shape-box" style={{ borderRadius: 22, background: 'var(--card-solid)', boxShadow: '0 24px 70px -20px rgba(0,0,0,.85)' }}></div><div className="specs" style={{ marginTop: 10 }}>solid fill required</div></Demo>
        <Demo cap="glow (accent)" cls="tight"><div className="shape-box" style={{ borderRadius: 22, borderColor: 'color-mix(in srgb,var(--acc) 40%,transparent)', boxShadow: '0 0 44px -10px color-mix(in srgb,var(--acc) calc(45% * var(--glow)),transparent)' }}></div><div className="specs" style={{ marginTop: 10 }}>× var(--glow)</div></Demo>
      </div>

      <Sub t="borders & tilt" />
      <div className="g3">
        <Demo cap="solid 1px — structure" cls="tight"><div style={{ height: 54, borderRadius: 18, border: '1px solid var(--line)' }}></div></Demo>
        <Demo cap="dashed 1.5px — the not-yet" cls="tight"><div style={{ height: 54, borderRadius: 18, border: '1.5px dashed rgba(255,255,255,.16)' }}></div><div className="specs" style={{ marginTop: 9 }}>upcoming, empty, add-new</div></Demo>
        <Demo cap="sticker — hard shadow + tilt" cls="tight">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', height: 54 }}>
            <span className="sticker" style={{ '--sc': H.lime.c, '--si': H.lime.ink, '--rot': '-2deg' }}>↑ $5,084</span>
            <span className="sticker" style={{ '--sc': H.pink.c, '--si': H.pink.ink, '--rot': '1.5deg' }}>nice</span>
          </div>
        </Demo>
      </div>
      <Toks list={['tilt range  −2deg … 2deg', 'sticker shadow  3px 4px 0 rgba(0,0,0,.5)', 'grid  12 col · 20px gap', 'widget pad  24px']} />
      <Demo cap="12-column grid · s4 / s5 / s7 / s8 / s12" cls="tight" style={{ marginTop: 18 }}>
        <div className="mini-grid">{Array.from({ length: 12 }).map((_, i) => <i key={i}></i>)}</div>
      </Demo>
    </Sec>
  );
}

const MOTIONS = [
  ['blobby', '8s ∞', 'organic radius morph — logo, nav, fab, xl glyphs'],
  ['rise', '.6s bounce', 'entrance, staggered .07s per widget (d1–d7)'],
  ['twinkle', '3.5s ∞', 'the ✦ star in the wordmark and sign-off'],
  ['pulseDot', '3.6s ∞', 'the hue dot before every widget title'],
  ['candyGrow', '1s bounce', 'progress bars filling from 0'],
  ['draw', '1.6s', 'chart lines drawing themselves in'],
  ['sheen', '7s ∞', 'the light sweep across the credit card'],
  ['tick', '36s linear ∞', 'the wins marquee, paused on hover'],
  ['popIn', '.2s bounce', 'popovers, menus, toasts'],
  ['shimmer', '1.5s ∞', 'skeleton loading'],
  ['drift', '26–34s ∞', 'background orbs'],
];

function SecMotion() {
  const [k, setK] = useState(0);
  return (
    <Sec id="motion" n="04" title="motion" sub="Everything overshoots slightly. One easing curve does the work — cubic-bezier(.34, 1.56, .64, 1) — and it is the reason a spreadsheet feels like a toy.">
      <div className="g3">
        <Demo cap="hover — lift"><div className="motion-box"><i style={{ transition: 'transform .25s var(--bounce)' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-6px)'} onMouseLeave={(e) => e.currentTarget.style.transform = ''}></i></div><div className="specs" style={{ marginTop: 10 }}>translateY(−2…−4px) · .2–.25s</div></Demo>
        <Demo cap="press — squash"><div className="motion-box"><i style={{ transition: 'transform .18s var(--bounce)' }} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(.88)'} onMouseUp={(e) => e.currentTarget.style.transform = ''} onMouseLeave={(e) => e.currentTarget.style.transform = ''}></i></div><div className="specs" style={{ marginTop: 10 }}>scale(.90….94) · instant</div></Demo>
        <Demo cap="hover — blob to circle"><div className="motion-box"><i className="glyph" style={{ ...hue('aqua'), width: 34, height: 34 }}>{I('Sparkle', 16)}</i></div><div className="specs" style={{ marginTop: 10 }}>radius + rotate(−8deg) · .3s</div></Demo>
      </div>
      <Sub t="named animations" note="all defined in styles.css" />
      <Demo>
        <div className="g2">
          <div className="specs">{MOTIONS.slice(0, 6).map(([n, d, u]) => <div key={n}><b>{n}</b> · {d} — {u}</div>)}</div>
          <div className="specs">{MOTIONS.slice(6).map(([n, d, u]) => <div key={n}><b>{n}</b> · {d} — {u}</div>)}</div>
        </div>
      </Demo>
      <Sub t="entrance stagger" />
      <Demo cap="press replay to re-run the rise sequence">
        <div key={k} className="rowx">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={'rise d' + (i + 1)} style={{ width: 92, height: 64, borderRadius: 20, background: 'rgba(255,255,255,.05)', border: '1px solid var(--line)' }}></div>
          ))}
        </div>
        <button className="btn-ghost" style={{ marginTop: 16 }} onClick={() => setK(k + 1)}>{I('Repeat', 12)} replay</button>
      </Demo>
      <Note>Every animation is switched off under <code style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>prefers-reduced-motion</code>. The marquee stops, the orbs freeze, counts jump straight to their value.</Note>
    </Sec>
  );
}

function SecIcons() {
  const names = Object.keys(Icon).filter((k) => !['Custom', 'Gear', 'Dots'].includes(k));
  return (
    <Sec id="icons" n="05" title="icons" sub="One family, one weight: 24px box, 1.5 stroke, round caps and joins. Icons never carry color of their own — they inherit --hc, --mut or --acc-ink from whatever holds them.">
      <Demo cap={names.length + ' icons'}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(84px,1fr))', gap: 4 }}>
          {names.map((n) => <div className="icon-cell" key={n}>{I(n, 20)}<span>{n}</span></div>)}
        </div>
      </Demo>
      <div className="g2" style={{ marginTop: 18 }}>
        <Demo cap="sizes in context">
          <div className="rowx g20" style={{ alignItems: 'flex-end' }}>
            <Item lb="12 · chips">{I('Plus', 12)}</Item>
            <Item lb="14 · pills">{I('Plus', 14)}</Item>
            <Item lb="16 · rows">{I('Plus', 16)}</Item>
            <Item lb="18 · nav">{I('Plus', 18)}</Item>
            <Item lb="19 · bubbles">{I('Plus', 19)}</Item>
            <Item lb="2.2 stroke · cta">{I('Plus', 19, { sw: 2.2 })}</Item>
          </div>
        </Demo>
        <Demo cap="containers">
          <div className="rowx g20" style={{ ...hue('lav'), alignItems: 'flex-end' }}>
            <Item lb="blob"><span className="glyph">{I('Wallet', 17)}</span></Item>
            <Item lb="square"><span className="glyph sq">{I('Wallet', 17)}</span></Item>
            <Item lb="circle"><span className="glyph circ">{I('Wallet', 17)}</span></Item>
            <Item lb="ring"><span className="glyph ring circ">{I('Wallet', 17)}</span></Item>
            <Item lb="solid"><span className="glyph solid">{I('Wallet', 17)}</span></Item>
            <Item lb="xl · empty states"><span className="glyph xl">{I('Wallet', 26)}</span></Item>
          </div>
        </Demo>
      </div>
    </Sec>
  );
}

Object.assign(window, { SecColor, SecType, SecShape, SecMotion, SecIcons });
