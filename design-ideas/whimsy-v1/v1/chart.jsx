// Cashflow area+line chart with crosshair tooltip and progressive draw.
// Receives `series`: [{date, income, expense}, ...]

function CashflowChart({ series, accent = '#A78BFA' }) {
  const wrapRef = React.useRef(null);
  const [size, setSize] = React.useState({ w: 800, h: 280 });
  const [hover, setHover] = React.useState(null); // index

  React.useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: Math.max(320, r.width), h: r.height || 280 });
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const padL = 44, padR = 12, padT = 18, padB = 28;
  const W = size.w, H = size.h;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const max = React.useMemo(() => {
    const m = Math.max(...series.map((d) => Math.max(d.income, d.expense)));
    // round up to nice number
    const p = Math.pow(10, Math.floor(Math.log10(m)));
    return Math.ceil(m / p) * p;
  }, [series]);

  const xAt = (i) => padL + (innerW * i) / (series.length - 1);
  const yAt = (v) => padT + innerH - (innerH * v) / max;

  // Smooth path via Catmull-Rom -> Bezier
  const smoothPath = (vals) => {
    const pts = vals.map((v, i) => [xAt(i), yAt(v)]);
    if (pts.length < 2) return '';
    let d = `M${pts[0][0]},${pts[0][1]}`;
    const tension = 0.5;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const cp1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension * 2;
      const cp1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension * 2;
      const cp2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension * 2;
      const cp2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension * 2;
      d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2[0]},${p2[1]}`;
    }
    return d;
  };

  const incPath = smoothPath(series.map((d) => d.income));
  const expPath = smoothPath(series.map((d) => d.expense));

  // Area paths (close at baseline)
  const areaPath = (path) =>
    `${path} L${xAt(series.length - 1)},${yAt(0)} L${xAt(0)},${yAt(0)} Z`;

  // Grid ticks (4)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(max * p));

  // Date labels — show every 5 days
  const fmtDate = (d) => d.toLocaleString('en-US', { month: 'short', day: 'numeric' });

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    if (x < padL || x > padL + innerW) { setHover(null); return; }
    const i = Math.round(((x - padL) / innerW) * (series.length - 1));
    setHover(Math.max(0, Math.min(series.length - 1, i)));
  };
  const onLeave = () => setHover(null);

  const fmtMoney = (n) => '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 });

  // Tooltip position
  const tipX = hover != null ? xAt(hover) : 0;
  const tipY = hover != null ? yAt(Math.max(series[hover].income, series[hover].expense)) - 14 : 0;

  // Approx total path length for stroke-dash trick (cheap heuristic)
  const approxLen = (innerW * 1.4) | 0;

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%', height: '100%' }}
         onMouseMove={onMove} onMouseLeave={onLeave}>
      <svg width={W} height={H} style={{ display: 'block', position: 'relative', zIndex: 1 }}>
        <defs>
          <linearGradient id="incFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.32" />
            <stop offset="60%" stopColor={accent} stopOpacity="0.08" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="expFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* horizontal gridlines */}
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={yAt(t)} y2={yAt(t)}
                  stroke="rgba(255,255,255,0.04)" strokeWidth="1"
                  strokeDasharray={i === 0 ? '' : '3 4'} />
            <text x={padL - 10} y={yAt(t) + 4} fill="#6B7280" fontSize="10.5"
                  textAnchor="end" fontFamily="JetBrains Mono, monospace">
              {t === 0 ? '0' : (t >= 1000 ? `${Math.round(t/1000)}k` : t)}
            </text>
          </g>
        ))}

        {/* x ticks */}
        {series.map((d, i) => (
          i % 5 === 0 || i === series.length - 1 ? (
            <text key={i} x={xAt(i)} y={H - 8} fill="#6B7280" fontSize="10.5"
                  textAnchor="middle" fontFamily="JetBrains Mono, monospace">
              {fmtDate(d.date)}
            </text>
          ) : null
        ))}

        {/* areas (fade in after draw) */}
        <path className="fade-in" d={areaPath(expPath)} fill="url(#expFill)" />
        <path className="fade-in" d={areaPath(incPath)} fill="url(#incFill)" />

        {/* expense line */}
        <path d={expPath} fill="none" stroke="#EF4444" strokeWidth="1.4"
              strokeOpacity="0.7" strokeDasharray="4 4" />

        {/* income line - drawing in progressively */}
        <path className="draw" d={incPath} fill="none" stroke={accent}
              strokeWidth="2.2" strokeLinecap="round"
              style={{ '--len': approxLen, filter: 'url(#glow)' }} />

        {/* baseline */}
        <line x1={padL} x2={W - padR} y1={yAt(0)} y2={yAt(0)}
              stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

        {/* crosshair */}
        {hover != null && (
          <g pointerEvents="none">
            <line x1={xAt(hover)} x2={xAt(hover)} y1={padT} y2={padT + innerH}
                  stroke={accent} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 3" />
            <circle cx={xAt(hover)} cy={yAt(series[hover].income)} r="5"
                    fill={accent} stroke="#0F1117" strokeWidth="2" />
            <circle cx={xAt(hover)} cy={yAt(series[hover].income)} r="10"
                    fill={accent} opacity="0.18" />
            <circle cx={xAt(hover)} cy={yAt(series[hover].expense)} r="4"
                    fill="#EF4444" stroke="#0F1117" strokeWidth="2" />
          </g>
        )}
      </svg>

      {hover != null && (
        <div className="crosshair-info show"
             style={{ left: Math.max(90, Math.min(W - 90, tipX)), top: Math.max(20, tipY) }}>
          <div className="date">{series[hover].date.toLocaleString('en-US', { weekday:'short', month:'short', day:'numeric' })}</div>
          <div className="ln">
            <span className="l"><i style={{ background: accent }} />Income</span>
            <span className="v" style={{ color: accent }}>{fmtMoney(series[hover].income)}</span>
          </div>
          <div className="ln">
            <span className="l"><i style={{ background: '#EF4444' }} />Expense</span>
            <span className="v" style={{ color: '#F87171' }}>{fmtMoney(series[hover].expense)}</span>
          </div>
          <div className="ln">
            <span className="l">Net</span>
            <span className="v" style={{ color: '#F5F7FA' }}>
              {(series[hover].income - series[hover].expense) >= 0 ? '+' : '−'}
              {fmtMoney(series[hover].income - series[hover].expense)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact sparkline for metric cards
function Spark({ values, color = '#A78BFA', w = 80, h = 32, fill = true }) {
  const max = Math.max(...values), min = Math.min(...values);
  const range = max - min || 1;
  const step = w / (values.length - 1);
  const pts = values.map((v, i) => [i * step, h - 4 - ((v - min) / range) * (h - 8)]);
  const path = pts.reduce((d, [x, y], i) => d + (i === 0 ? `M${x},${y}` : ` L${x},${y}`), '');
  const area = `${path} L${w},${h} L0,${h} Z`;
  return (
    <svg width={w} height={h}>
      <defs>
        <linearGradient id={`sp-${color.replace('#','')}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#sp-${color.replace('#','')})`} />}
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

window.CashflowChart = CashflowChart;
window.Spark = Spark;
