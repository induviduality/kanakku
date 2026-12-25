// Night Candy charts — glowing SVG, hand-plotted.
// Exposes: GlowArea, Lollipops, CandyDonut, GoalRing, GlowSpark.

const { useState, useRef, useEffect } = React;

const nfmt = (v) => '$' + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 0 });
const kfmt = (v) => '$' + (v >= 1000 ? Math.round(v / 1000) + 'k' : v);

function useWidth(ref, fallback = 560) {
  const [w, setW] = useState(fallback);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((es) => { for (const e of es) setW(e.contentRect.width); });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return Math.max(w, 200);
}

/* ── GlowArea: net worth line with neon glow + crosshair ─────────────── */
function GlowArea({ data, color = '#C8F55A', id = 'ga' }) {
  const H = 230, PL = 42, PR = 12, PT = 16, PB = 26;
  const wrapRef = useRef(null);
  const W = useWidth(wrapRef, 640);
  const [hover, setHover] = useState(null);

  const vals = data.map((d) => d.v);
  const lo = Math.min(...vals) * 0.97, hi = Math.max(...vals) * 1.02;
  const x = (i) => PL + (i / (data.length - 1)) * (W - PL - PR);
  const y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);

  const pts = data.map((d, i) => [x(i), y(d.v)]);
  const line = pts.reduce((acc, [px, py], i, a) => {
    if (i === 0) return `M ${px} ${py}`;
    const [x0, y0] = a[i - 1];
    const cx = (x0 + px) / 2;
    return acc + ` C ${cx} ${y0}, ${cx} ${py}, ${px} ${py}`;
  }, '');
  const area = line + ` L ${x(data.length - 1)} ${H - PB} L ${x(0)} ${H - PB} Z`;

  const onMove = (e) => {
    const r = wrapRef.current.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left - PL) / (W - PL - PR)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  const h = hover != null ? data[hover] : null;
  const last = data[data.length - 1];

  return (
    <div className="chart-wrap" ref={wrapRef} style={{ height: H }}
      onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <filter id={id + 'g'} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {[0, 0.5, 1].map((t) => {
          const v = lo + t * (hi - lo);
          return (
            <g key={t}>
              <line x1={PL} x2={W - PR} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,0.07)" strokeDasharray="3 6" />
              <text x={PL - 8} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#6E6488" fontWeight="600" fontFamily="Outfit, sans-serif">
                {kfmt(Math.round(v / 100) * 100)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => (i % 2 === 1 || i === 0) && (
          <text key={d.m} x={x(i)} y={H - 7} textAnchor="middle" fontSize="10" fill="#6E6488" fontWeight="600" fontFamily="Outfit, sans-serif">
            {d.m}
          </text>
        ))}
        <path d={area} fill={`url(#${id}f)`} className="fade-late" />
        <path d={line} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
          filter={`url(#${id}g)`} opacity="0.55" className="draw" style={{ '--len': 1600 }} />
        <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"
          className="draw" style={{ '--len': 1600 }} />
        {hover != null ? (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PT} y2={H - PB} stroke="rgba(255,255,255,0.22)" strokeDasharray="3 4" />
            <circle cx={x(hover)} cy={y(h.v)} r="6" fill={color} stroke="#120E1A" strokeWidth="3" />
          </g>
        ) : (
          <circle cx={x(data.length - 1)} cy={y(last.v)} r="5.5" fill={color} stroke="#120E1A" strokeWidth="3" className="fade-late" />
        )}
      </svg>
      <div className={'tt' + (h ? ' show' : '')}
        style={h ? { left: x(hover), top: y(h.v) } : { left: 0, top: 0 }}>
        {h && (<>
          <div className="tdate">{h.m} · net worth</div>
          <div className="tln"><span className="l"><i style={{ background: color }} />total</span><span className="v">{nfmt(h.v)}</span></div>
          {hover > 0 && (
            <div className="tln"><span className="l"><i style={{ background: '#FF8FD8' }} />moved</span>
              <span className="v">{(h.v - data[hover - 1].v >= 0 ? '+' : '−') + nfmt(h.v - data[hover - 1].v)}</span></div>
          )}
        </>)}
      </div>
    </div>
  );
}

/* ── Lollipops: cashflow as paired lollipop stems ────────────────────── */
function Lollipops({ data, cIn = '#C8F55A', cOut = '#FF6E5E' }) {
  const H = 210, PL = 36, PR = 8, PT = 18, PB = 26;
  const wrapRef = useRef(null);
  const W = useWidth(wrapRef, 380);
  const [hover, setHover] = useState(null);
  const hi = Math.max(...data.map((d) => Math.max(d.inc, d.exp))) * 1.15;
  const gx = (i) => PL + ((i + 0.5) / data.length) * (W - PL - PR);
  const y = (v) => PT + (1 - v / hi) * (H - PT - PB);
  const off = 7;

  return (
    <div className="chart-wrap" ref={wrapRef} style={{ height: H }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
        {[0.5, 1].map((t) => (
          <line key={t} x1={PL} x2={W - PR} y1={y(hi * t)} y2={y(hi * t)} stroke="rgba(255,255,255,0.07)" strokeDasharray="3 6" />
        ))}
        {data.map((d, i) => {
          const cx = gx(i), dim = hover != null && hover !== i;
          return (
            <g key={d.m} opacity={dim ? 0.35 : 1} style={{ transition: 'opacity .2s' }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={cx - 18} y={PT - 8} width={36} height={H - PT - PB + 8} fill="transparent" />
              <line x1={cx - off} x2={cx - off} y1={H - PB} y2={y(d.inc) + 6} stroke={cIn} strokeWidth="3" strokeLinecap="round" opacity="0.5"
                className="lolli" style={{ '--i': i }} />
              <circle cx={cx - off} cy={y(d.inc)} r={hover === i ? 8 : 6.5} fill={cIn}
                className="lolli" style={{ '--i': i, transition: 'r .2s' }} />
              <line x1={cx + off} x2={cx + off} y1={H - PB} y2={y(d.exp) + 6} stroke={cOut} strokeWidth="3" strokeLinecap="round" opacity="0.5"
                className="lolli" style={{ '--i': i + 0.5 }} />
              <circle cx={cx + off} cy={y(d.exp)} r={hover === i ? 7 : 5.5} fill={cOut}
                className="lolli" style={{ '--i': i + 0.5, transition: 'r .2s' }} />
              <text x={cx} y={H - 7} textAnchor="middle" fontSize="10" fontWeight="600"
                fill={hover === i ? '#F4F0FF' : '#6E6488'} fontFamily="Outfit, sans-serif">{d.m}</text>
            </g>
          );
        })}
      </svg>
      <div className={'tt' + (hover != null ? ' show' : '')}
        style={hover != null ? { left: gx(hover), top: y(Math.max(data[hover].inc, data[hover].exp)) } : { left: 0, top: 0 }}>
        {hover != null && (<>
          <div className="tdate">{data[hover].m}</div>
          <div className="tln"><span className="l"><i style={{ background: cIn }} />in</span><span className="v">{nfmt(data[hover].inc)}</span></div>
          <div className="tln"><span className="l"><i style={{ background: cOut }} />out</span><span className="v">{nfmt(data[hover].exp)}</span></div>
          <div className="tln"><span className="l"><i style={{ background: '#B79CFF' }} />kept</span><span className="v">{nfmt(data[hover].inc - data[hover].exp)}</span></div>
        </>)}
      </div>
      <style>{`
        .lolli{animation:lolliUp .6s cubic-bezier(.34,1.56,.64,1) both;animation-delay:calc(var(--i)*70ms + 200ms)}
        @keyframes lolliUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion:reduce){.lolli{animation:none}}
      `}</style>
    </div>
  );
}

/* ── CandyDonut ──────────────────────────────────────────────────────── */
function CandyDonut({ items, hues, size = 178 }) {
  const total = items.reduce((s, it) => s + it.v, 0);
  const R = 58, SW = 16, C = 2 * Math.PI * R;
  const [hover, setHover] = useState(null);
  let acc = 0;
  const segs = items.map((it) => { const s = { ...it, frac: it.v / total, start: acc }; acc += it.v / total; return s; });
  const a = hover != null ? segs[hover] : null;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" style={{ display: 'block', overflow: 'visible' }}>
      <g transform="rotate(-90 80 80)">
        {segs.map((s, i) => (
          <circle key={s.name} cx="80" cy="80" r={R} fill="none"
            stroke={hues[s.h].c}
            strokeWidth={hover === i ? SW + 5 : SW}
            strokeDasharray={`${Math.max(s.frac * C - 4, 1.5)} ${C}`}
            strokeDashoffset={-s.start * C}
            strokeLinecap="round"
            opacity={hover != null && hover !== i ? 0.28 : 1}
            style={{
              transition: 'stroke-width .22s cubic-bezier(.34,1.56,.64,1), opacity .2s',
              cursor: 'pointer',
              filter: hover === i ? `drop-shadow(0 0 10px ${hues[s.h].c})` : 'none',
            }}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
          />
        ))}
      </g>
      <text x="80" y="72" textAnchor="middle" fontSize="9.5" fill="#A99EC2" fontWeight="700"
        fontFamily="Outfit, sans-serif" style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }}>
        {a ? a.name : 'this month'}
      </text>
      <text x="80" y="95" textAnchor="middle" fontSize="17" fill="#F4F0FF" fontWeight="500"
        fontFamily="Unbounded, sans-serif">
        {a ? nfmt(a.v) : nfmt(total)}
      </text>
    </svg>
  );
}

/* ── GoalRing ────────────────────────────────────────────────────────── */
function GoalRing({ frac, color, size = 50 }) {
  const R = 19, C = 2 * Math.PI * R;
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" style={{ display: 'block', flexShrink: 0, overflow: 'visible' }}>
      <circle cx="25" cy="25" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" strokeDasharray="1 6" strokeLinecap="round" />
      <circle cx="25" cy="25" r={R} fill="none" stroke={color} strokeWidth="4.5"
        strokeLinecap="round" strokeDasharray={`${frac * C} ${C}`}
        transform="rotate(-90 25 25)"
        style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: 'stroke-dasharray 1s cubic-bezier(.22,1,.36,1)' }} />
      <text x="25" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#F4F0FF" fontFamily="Outfit, sans-serif">
        {Math.round(frac * 100)}
      </text>
    </svg>
  );
}

/* ── GlowSpark ───────────────────────────────────────────────────────── */
function GlowSpark({ vals, h = 52, color = '#5FE8CE', id = 'gs' }) {
  const wrapRef = useRef(null);
  const w = useWidth(wrapRef, 300);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const pts = vals.map((v, i) => [
    (i / (vals.length - 1)) * (w - 8) + 4,
    5 + (1 - (v - lo) / (hi - lo || 1)) * (h - 10),
  ]);
  const d = pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  return (
    <div ref={wrapRef}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <filter id={id + 'g'} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        <path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
          filter={`url(#${id}g)`} opacity="0.5" />
        <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill={color}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      </svg>
    </div>
  );
}

Object.assign(window, { GlowArea, Lollipops, CandyDonut, GoalRing, GlowSpark, nfmt, kfmt });
