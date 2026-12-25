// Charts for Kanakku v2 — hand-plotted SVG, warm palette.
// Exposes: NetWorthChart, CashflowBars, Donut, Sparkline, GoalRing.

const { useState, useRef, useMemo } = React;

const fmtK = (v) => '$' + (v >= 1000 ? (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + 'k' : v);
const fmtMoney = (v) =>
  '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

// Measure a container's width so charts render at true pixel size —
// text stays undistorted (no preserveAspectRatio="none" stretching).
function useWidth(ref, fallback = 560) {
  const [w, setW] = useState(fallback);
  React.useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((es) => {
      for (const e of es) setW(e.contentRect.width);
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return Math.max(w, 200);
}

/* ── Net worth area chart with crosshair ─────────────────────────────── */
function NetWorthChart({ data, accent = '#4E7358', annotate }) {
  const H = 225, PL = 44, PR = 10, PT = 14, PB = 26;
  const [hover, setHover] = useState(null);
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const W = useWidth(wrapRef, 640);

  const vals = data.map((d) => d.v);
  const lo = Math.min(...vals) * 0.97, hi = Math.max(...vals) * 1.02;
  const x = (i) => PL + (i / (data.length - 1)) * (W - PL - PR);
  const y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);

  const pts = data.map((d, i) => [x(i), y(d.v)]);
  // smooth cubic path
  const line = pts.reduce((acc, [px, py], i, a) => {
    if (i === 0) return `M ${px} ${py}`;
    const [x0, y0] = a[i - 1];
    const cx = (x0 + px) / 2;
    return acc + ` C ${cx} ${y0}, ${cx} ${py}, ${px} ${py}`;
  }, '');
  const area = line + ` L ${x(data.length - 1)} ${H - PB} L ${x(0)} ${H - PB} Z`;

  const ticks = [0, 0.5, 1].map((t) => lo + t * (hi - lo));

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const i = Math.round(((mx - PL) / (W - PL - PR)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  const h = hover != null ? data[hover] : null;

  return (
    <div className="nw-chart" ref={wrapRef}>
      <svg
        ref={ref} viewBox={`0 0 ${W} ${H}`} width={W} height={H}
        style={{ display: 'block', overflow: 'visible' }}
        onMouseMove={onMove} onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="nwfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} stroke="rgba(92,72,40,0.10)" strokeDasharray="3 5" />
            <text x={PL - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10.5"
              fill="#AFA692" fontWeight="600" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {fmtK(Math.round(t / 100) * 100)}
            </text>
          </g>
        ))}
        {data.map((d, i) => (i % 2 === 1 || i === 0) && (
          <text key={d.m} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="#AFA692" fontWeight="600">
            {d.m}
          </text>
        ))}
        <path d={area} fill="url(#nwfill)" className="fade-late" />
        <path d={line} fill="none" stroke={accent} strokeWidth="2.5"
          strokeLinecap="round" className="draw" style={{ '--len': 1400 }} />
        {hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PT} y2={H - PB} stroke="rgba(92,72,40,0.28)" strokeDasharray="3 4" />
            <circle cx={x(hover)} cy={y(h.v)} r="5.5" fill={accent} stroke="#FFFDF7" strokeWidth="2.5" />
          </g>
        )}
        {hover == null && (
          <circle cx={x(data.length - 1)} cy={y(data[data.length - 1].v)} r="5"
            fill={accent} stroke="#FFFDF7" strokeWidth="2.5" className="fade-late" />
        )}
        {annotate && hover == null && (
          <g className="fade-late">
            <ellipse
              cx={x(data.length - 1)} cy={y(data[data.length - 1].v)}
              rx="17" ry="12" fill="none" stroke="#C08F2E" strokeWidth="1.6"
              strokeDasharray="3 4" strokeLinecap="round"
              transform={`rotate(-8 ${x(data.length - 1)} ${y(data[data.length - 1].v)})`}
            />
            <text
              x={x(data.length - 1) - 26} y={y(data[data.length - 1].v) - 16}
              textAnchor="end" fontSize="14.5" fill="#96701F"
              fontFamily="Newsreader, Georgia, serif" fontStyle="italic"
            >{annotate} ↗</text>
          </g>
        )}
      </svg>
      <div
        className={'tt' + (h ? ' show' : '')}
        style={h ? { left: x(hover), top: y(h.v) } : { left: 0, top: 0 }}
      >
        {h && (<>
          <div className="tdate">{h.m} · net worth</div>
          <div className="tln">
            <span className="l"><i style={{ background: accent }} />Total</span>
            <span className="v num">{fmtMoney(h.v)}</span>
          </div>
          {hover > 0 && (
            <div className="tln">
              <span className="l"><i style={{ background: '#C08F2E' }} />Change</span>
              <span className="v num">{(h.v - data[hover - 1].v >= 0 ? '+' : '−') + fmtMoney(h.v - data[hover - 1].v)}</span>
            </div>
          )}
        </>)}
      </div>
    </div>
  );
}

/* ── Cashflow paired bars ─────────────────────────────────────────────── */
function CashflowBars({ data, pos = '#4F7D5B', neg = '#BC5B44' }) {
  const H = 210, PL = 40, PR = 6, PT = 12, PB = 26;
  const [hover, setHover] = useState(null);
  const wrapRef = useRef(null);
  const W = useWidth(wrapRef, 560);
  const hi = Math.max(...data.map((d) => Math.max(d.inc, d.exp))) * 1.12;
  const bw = 13, gap = 5;
  const gx = (i) => PL + ((i + 0.5) / data.length) * (W - PL - PR);
  const y = (v) => PT + (1 - v / hi) * (H - PT - PB);

  return (
    <div className="bars-wrap" ref={wrapRef}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={PL} x2={W - PR} y1={y(hi * t)} y2={y(hi * t)} stroke="rgba(92,72,40,0.09)" strokeDasharray="3 5" />
            <text x={PL - 7} y={y(hi * t) + 3.5} textAnchor="end" fontSize="10" fill="#AFA692" fontWeight="600">
              {fmtK(Math.round((hi * t) / 500) * 500)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = gx(i);
          const dim = hover != null && hover !== i;
          return (
            <g key={d.m} opacity={dim ? 0.42 : 1} style={{ transition: 'opacity .18s' }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={cx - bw - gap / 2} y={PT} width={bw * 2 + gap} height={H - PT - PB} fill="transparent" />
              <rect x={cx - bw - gap / 2} y={y(d.inc)} width={bw} rx="4.5"
                height={H - PB - y(d.inc)} fill={pos}
                className="bar-rise" style={{ '--i': i }} />
              <rect x={cx + gap / 2} y={y(d.exp)} width={bw} rx="4.5"
                height={H - PB - y(d.exp)} fill={neg} opacity="0.82"
                className="bar-rise" style={{ '--i': i + 0.5 }} />
              <text x={cx} y={H - 8} textAnchor="middle" fontSize="10.5" fill={hover === i ? '#5C5547' : '#AFA692'} fontWeight="700">
                {d.m}
              </text>
            </g>
          );
        })}
      </svg>
      <div className={'tt' + (hover != null ? ' show' : '')}
        style={hover != null ? { left: gx(hover), top: y(Math.max(data[hover].inc, data[hover].exp)) } : { left: 0, top: 0 }}>
        {hover != null && (<>
          <div className="tdate">{data[hover].m} · cashflow</div>
          <div className="tln"><span className="l"><i style={{ background: pos }} />In</span><span className="v num">{fmtMoney(data[hover].inc)}</span></div>
          <div className="tln"><span className="l"><i style={{ background: neg }} />Out</span><span className="v num">{fmtMoney(data[hover].exp)}</span></div>
          <div className="tln"><span className="l"><i style={{ background: '#C08F2E' }} />Kept</span><span className="v num">{fmtMoney(data[hover].inc - data[hover].exp)}</span></div>
        </>)}
      </div>
      <style>{`
        .bar-rise{transform-origin:center bottom;animation:barRise .7s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 60ms + 150ms)}
        @keyframes barRise{from{transform:scaleY(0)}to{transform:scaleY(1)}}
        @media (prefers-reduced-motion:reduce){.bar-rise{animation:none}}
      `}</style>
    </div>
  );
}

/* ── Donut ────────────────────────────────────────────────────────────── */
function Donut({ items, tints, size = 168, centerLabel }) {
  const total = items.reduce((s, it) => s + it.v, 0);
  const R = 60, SW = 17, C = 2 * Math.PI * R;
  const [hover, setHover] = useState(null);
  let off = 0;
  const segs = items.map((it) => {
    const frac = it.v / total;
    const seg = { ...it, frac, start: off };
    off += frac;
    return seg;
  });
  const active = hover != null ? segs[hover] : null;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" style={{ display: 'block' }}>
      <g transform="rotate(-90 80 80)">
        {segs.map((s, i) => (
          <circle key={s.name} cx="80" cy="80" r={R} fill="none"
            stroke={tints[s.c].dot}
            strokeWidth={hover === i ? SW + 4 : SW}
            strokeDasharray={`${Math.max(s.frac * C - 3, 1)} ${C}`}
            strokeDashoffset={-s.start * C}
            strokeLinecap="round"
            opacity={hover != null && hover !== i ? 0.35 : 1}
            style={{ transition: 'stroke-width .2s ease, opacity .2s ease', cursor: 'pointer' }}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
          />
        ))}
      </g>
      <text x="80" y="74" textAnchor="middle" fontSize="11" fill="#8B8270" fontWeight="700"
        style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        {active ? active.name.slice(0, 14) : centerLabel}
      </text>
      <text x="80" y="96" textAnchor="middle" fontSize="21" fill="#2E2A22" fontWeight="600"
        fontFamily="Newsreader, Georgia, serif" style={{ fontVariantNumeric: 'lining-nums' }}>
        {active ? fmtMoney(active.v) : fmtMoney(total)}
      </text>
    </svg>
  );
}

/* ── Sparkline ────────────────────────────────────────────────────────── */
function Sparkline({ vals, w = 96, h = 30, color = '#4E7358' }) {
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const pts = vals.map((v, i) => [
    (i / (vals.length - 1)) * (w - 4) + 2,
    2 + (1 - (v - lo) / (hi - lo || 1)) * (h - 4),
  ]);
  const d = pts.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: h }}>
      <path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.6" fill={color} />
    </svg>
  );
}

/* ── Goal ring ────────────────────────────────────────────────────────── */
function GoalRing({ frac, color, size = 46 }) {
  const R = 18, C = 2 * Math.PI * R;
  return (
    <svg width={size} height={size} viewBox="0 0 46 46" style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="23" cy="23" r={R} fill="none" stroke="rgba(92,72,40,0.12)" strokeWidth="4" />
      <circle cx="23" cy="23" r={R} fill="none" stroke={color} strokeWidth="4"
        strokeLinecap="round" strokeDasharray={`${frac * C} ${C}`}
        transform="rotate(-90 23 23)"
        style={{ transition: 'stroke-dasharray 1s cubic-bezier(.22,1,.36,1)' }} />
      <text x="23" y="27" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#5C5547"
        style={{ fontVariantNumeric: 'tabular-nums' }}>
        {Math.round(frac * 100)}
      </text>
    </svg>
  );
}

Object.assign(window, { NetWorthChart, CashflowBars, Donut, Sparkline, GoalRing, fmtMoney, fmtK });
