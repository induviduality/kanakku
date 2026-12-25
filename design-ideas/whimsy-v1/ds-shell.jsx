// Kanakku DS — shared docs primitives. Loaded before every section file.
const { useState, useEffect, useRef, useCallback } = React;
const DS = window.DASH;
const H = DS.HUES;
const HK = ['lime', 'coral', 'lav', 'aqua', 'butter', 'pink'];

const mm = (v, c = false) => '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: c ? 2 : 0, maximumFractionDigits: c ? 2 : 0 });
const hue = (h) => ({ '--hs': H[h].soft, '--hc': H[h].c, '--hi': H[h].ink });
const I = (name, size = 18, rest = {}) => <Icon.Custom name={name} size={size} {...rest} />;

function Sec({ id, n, title, sub, children }) {
  return (
    <section className="sec" id={id} data-screen-label={title}>
      <div className="sec-h"><span className="sec-n">{n}</span><h2 className="sec-t">{title}</h2></div>
      {sub && <p className="sec-s">{sub}</p>}
      {children}
    </section>
  );
}

function Sub({ t, note }) {
  return <div className="sub"><b>{t}</b><hr />{note && <span className="note">{note}</span>}</div>;
}

function Demo({ cap, children, cls = '', style }) {
  return (
    <div className={'demo ' + cls} style={style}>
      {cap && <div className="cap">{cap}</div>}
      {children}
    </div>
  );
}

function Item({ lb, children, ctr }) {
  return <div className={'item' + (ctr ? ' ctr' : '')}>{children}<span className="lb">{lb}</span></div>;
}

const Tok = ({ children }) => <span className="tok">{children}</span>;

function Toks({ list }) {
  return <div className="rowx g8" style={{ marginTop: 14 }}>{list.map((t) => <Tok key={t}>{t}</Tok>)}</div>;
}

function Note({ children }) {
  return <div className="note-b"><span className="mk">✦</span><span>{children}</span></div>;
}

function DoDont({ yes, no }) {
  return (
    <div className="do-dont">
      <div className="dd do"><div className="h">{I('Check', 14, { sw: 2.4 })} do</div>
        <ul>{yes.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <div className="dd dont"><div className="h">{I('Close', 14, { sw: 2.4 })} don't</div>
        <ul>{no.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
    </div>
  );
}

function Stage({ children, h = 320, cls = '' }) {
  return <div className={'stage ' + cls} style={{ height: h }}>{children}</div>;
}

/* The transaction row — used by four different sections, so it lives here. */
function Txn({ t }) {
  return (
    <div className="txn" style={{ ...hue(t.h), ...(t.sel ? { background: 'color-mix(in srgb,var(--acc) 11%,transparent)' } : {}), ...(t.pend ? { opacity: .72 } : {}) }}>
      {t.sel != null && <span className={'cbx' + (t.sel ? ' on' : '')} style={{ marginRight: -2 }}>{t.sel && I('Check', 13, { sw: 3 })}</span>}
      <span className="logo" style={t.pend ? { background: 'transparent', border: '1.5px dashed color-mix(in srgb,var(--hc) 45%,transparent)' } : null}>{I(t.icon, 16)}</span>
      <div className="meta">
        <div className="name" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          {t.name}
          {t.rec && <span style={{ color: 'var(--hc)', display: 'flex' }}>{I('Repeat', 12)}</span>}
          {t.flag && <span style={{ color: 'var(--coral)', display: 'flex' }}>{I('Bell', 12)}</span>}
        </div>
        <div className="when">{t.when}</div>
      </div>
      {t.people && <div className="avstack">{t.people.map((p, i) => <span key={i} className="avat sm" style={{ '--a1': H[HK[i]].c, '--a2': H[HK[i + 2]].c }}>{p}</span>)}</div>}
      {t.cat === '?' ? <button className="chipx dash" style={{ height: 26, fontSize: 11 }}>{I('Tag', 11)}categorize</button>
        : t.cat && <span className="cat">{t.cat}</span>}
      {t.chip && <span className={'chip ' + t.chip[1]}>{t.chip[0]}</span>}
      <div className={'amt' + (t.amount > 0 ? ' pos' : '')}>{t.amount > 0 ? '+' : '−'}{mm(t.amount, true)}</div>
    </div>
  );
}

/* Four chapters, one system. Each page loads only its own sections. */
const PAGES = {
  index: { file: 'Design%20System.html', ch: '01', t: 'foundations', s: 'the tokens underneath: color, type, shape, motion, icons', secs: ['SecColor', 'SecType', 'SecShape', 'SecMotion', 'SecIcons'] },
  atoms: { file: 'Design%20System%20-%20Atoms.html', ch: '02', t: 'atoms', s: 'the smallest pieces: buttons, chips, fields, controls, meters, status', secs: ['SecButtons', 'SecChips', 'SecInputs', 'SecSelection', 'SecMeters', 'SecStatus'] },
  components: { file: 'Design%20System%20-%20Components.html', ch: '03', t: 'components', s: 'the pieces that hold money: charts, entries, cards, accounts, and how they group', secs: ['SecViz', 'SecEntries', 'SecCards', 'SecStacking', 'SecCarousels', 'SecAccounts'] },
  patterns: { file: 'Design%20System%20-%20Patterns.html', ch: '04', t: 'patterns', s: 'the whole thing assembled: chrome, overlays, screens, and how we talk', secs: ['SecChrome', 'SecOverlays', 'SecScreens', 'SecVoice'] },
};
const PORDER = ['index', 'atoms', 'components', 'patterns'];

/* Section index — drives the rail and the anchors. */
const NAV = [
  { grp: 'foundations' },
  { id: 'color', n: '01', t: 'color', pg: 'index' },
  { id: 'type', n: '02', t: 'typography', pg: 'index' },
  { id: 'shape', n: '03', t: 'shape & depth', pg: 'index' },
  { id: 'motion', n: '04', t: 'motion', pg: 'index' },
  { id: 'icons', n: '05', t: 'icons', pg: 'index' },
  { grp: 'atoms' },
  { id: 'buttons', n: '06', t: 'buttons', pg: 'atoms' },
  { id: 'chips', n: '07', t: 'chips & tags', pg: 'atoms' },
  { id: 'inputs', n: '08', t: 'inputs', pg: 'atoms' },
  { id: 'selection', n: '09', t: 'selection', pg: 'atoms' },
  { id: 'meters', n: '10', t: 'meters', pg: 'atoms' },
  { id: 'status', n: '11', t: 'status & feedback', pg: 'atoms' },
  { grp: 'components' },
  { id: 'viz', n: '12', t: 'data viz', pg: 'components' },
  { id: 'entries', n: '13', t: 'entries', pg: 'components' },
  { id: 'cards', n: '14', t: 'cards', pg: 'components' },
  { id: 'stacking', n: '15', t: 'stacking', pg: 'components' },
  { id: 'carousels', n: '16', t: 'carousels', pg: 'components' },
  { id: 'accounts', n: '17', t: 'accounts & pay', pg: 'components' },
  { grp: 'patterns' },
  { id: 'chrome', n: '18', t: 'app chrome', pg: 'patterns' },
  { id: 'overlays', n: '19', t: 'overlays', pg: 'patterns' },
  { id: 'screens', n: '20', t: 'compositions', pg: 'patterns' },
  { id: 'voice', n: '21', t: 'voice & tone', pg: 'patterns' },
];

function useSpy(ids) {
  const [on, setOn] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id); });
    }, { rootMargin: '-12% 0px -74% 0px' });
    ids.forEach((i) => { const el = document.getElementById(i); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return on;
}

Object.assign(window, { DS, H, HK, mm, hue, I, Sec, Sub, Demo, Item, Tok, Toks, Note, DoDont, Stage, Txn, NAV, PAGES, PORDER, useSpy });
