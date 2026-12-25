// Lightweight, single-stroke icon set. 20px viewbox, stroke=1.5.
const Ic = ({ d, size = 18, fill = "none", stroke = "currentColor", sw = 1.5, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke}
       strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...rest}>
    {typeof d === 'string' ? <path d={d} /> : d}
  </svg>
);

const Icon = {
  Grid:   (p) => <Ic {...p} d={<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>} />,
  Wallet: (p) => <Ic {...p} d={<><path d="M3 7c0-1.1.9-2 2-2h12a2 2 0 0 1 2 2v1H5a2 2 0 0 0-2 2V7z"/><path d="M3 10v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7H6a3 3 0 0 1-3-3v3z"/><circle cx="16.5" cy="14.5" r="1.2" fill="currentColor" stroke="none"/></>} />,
  Chart:  (p) => <Ic {...p} d={<><path d="M3 3v18h18"/><path d="M7 14l4-5 4 3 5-7"/></>} />,
  Card:   (p) => <Ic {...p} d={<><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19"/><path d="M6 14.5h3M11 14.5h3"/></>} />,
  Target: (p) => <Ic {...p} d={<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></>} />,
  Reports:(p) => <Ic {...p} d={<><path d="M4 4h12l4 4v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M16 4v4h4"/><path d="M7 13h6M7 17h8M7 9h3"/></>} />,
  Vault:  (p) => <Ic {...p} d={<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5v.5M12 15v.5M8.5 12h-.5M16 12h-.5"/></>} />,
  Cog:    (p) => <Ic {...p} d={<><circle cx="12" cy="12" r="2.6"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></>} />,
  Search: (p) => <Ic {...p} d={<><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></>} />,
  Bell:   (p) => <Ic {...p} d={<><path d="M6 8a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6.5H4c.5-1 2-2.5 2-6.5z"/><path d="M10 19a2 2 0 0 0 4 0"/></>} />,
  Calendar:(p)=> <Ic {...p} d={<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></>} />,
  Chevron:(p) => <Ic {...p} d="m9 6 6 6-6 6" />,
  ChevronDown:(p)=><Ic {...p} d="m6 9 6 6 6-6" />,
  ArrowUp:(p) => <Ic {...p} d="M12 19V5M5 12l7-7 7 7" />,
  ArrowDown:(p)=><Ic {...p} d="M12 5v14M19 12l-7 7-7-7" />,
  ArrowUpRight:(p)=><Ic {...p} d="M7 17 17 7M9 7h8v8" />,
  Plus:   (p) => <Ic {...p} d="M12 5v14M5 12h14" />,
  Filter: (p) => <Ic {...p} d="M3 5h18M6 12h12M10 19h4" />,
  Download:(p)=> <Ic {...p} d={<><path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/></>} />,
  Sparkle:(p) => <Ic {...p} d={<><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></>} />,
  Bolt:   (p) => <Ic {...p} d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
  Eye:    (p) => <Ic {...p} d={<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></>} />,
  More:   (p) => <Ic {...p} d={<><circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/></>} />,
  TrendUp:(p) => <Ic {...p} d="M3 17 9 11l4 4 8-8M14 5h7v7" />,
  Coffee: (p) => <Ic {...p} d={<><path d="M3 8h13v6a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2"/><path d="M7 3v2M11 3v2"/></>} />,
  Cart:   (p) => <Ic {...p} d={<><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M2 3h2l3 12h12l2-8H6"/></>} />,
  Home:   (p) => <Ic {...p} d="M3 11 12 3l9 8v9a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2v-9z" />,
  Plane:  (p) => <Ic {...p} d="M21 16v-2l-9-5V4a1.5 1.5 0 0 0-3 0v5l-9 5v2l9-3v5l-2 1v2l3.5-1L14 21v-2l-2-1v-5l9 3z" />,
  Film:   (p) => <Ic {...p} d={<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M9 4v16M15 4v16"/></>} />,
  Heart:  (p) => <Ic {...p} d="M12 21s-7-4.5-9.3-9A5.3 5.3 0 0 1 12 5.5 5.3 5.3 0 0 1 21.3 12C19 16.5 12 21 12 21z" />,
  Phone:  (p) => <Ic {...p} d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z" />,
  Music:  (p) => <Ic {...p} d={<><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></>} />,
  Shield: (p) => <Ic {...p} d="M12 3 4 6v6c0 4.5 3.2 8.5 8 9 4.8-.5 8-4.5 8-9V6l-8-3z" />,
  Leaf:   (p) => <Ic {...p} d={<><path d="M20 4C11.5 4 5.2 9 4 20c11-1.2 16-7.5 16-16z"/><path d="M4.5 19.5C8.5 13.5 13 9.5 18 6.5"/></>} />,
  Sun:    (p) => <Ic {...p} d={<><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></>} />,
  Receipt:(p) => <Ic {...p} d={<><path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21V3z"/><path d="M9 8h6M9 12h6M9 16h4"/></>} />,
  Repeat: (p) => <Ic {...p} d={<><path d="m17 2 4 4-4 4"/><path d="M21 6H8a5 5 0 0 0-5 5v1"/><path d="m7 22-4-4 4-4"/><path d="M3 18h13a5 5 0 0 0 5-5v-1"/></>} />,
  Pencil: (p) => <Ic {...p} d="M17 3l4 4L8 20l-5 1 1-5L17 3z" />,
  Tag:    (p) => <Ic {...p} d={<><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"/></>} />,
  Camera: (p) => <Ic {...p} d={<><path d="M3 8a2 2 0 0 1 2-2h2l2-2.5h6L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z"/><circle cx="12" cy="13" r="3.5"/></>} />,
  Check:  (p) => <Ic {...p} d="m4.5 12.5 5 5L20 6.5" />,
  Close:  (p) => <Ic {...p} d="M6 6l12 12M18 6 6 18" />,
  Send:   (p) => <Ic {...p} d={<><path d="m21 3-9.5 9.5"/><path d="M21 3 14 21l-2.5-8.5L3 10 21 3z"/></>} />,
};

// Aliases + name-based resolver used across the app.
Icon.Gear = Icon.Cog;
Icon.Dots = Icon.More;
Icon.Custom = ({ name, ...p }) => {
  const C = Icon[name];
  return C ? <C {...p} /> : null;
};

window.Icon = Icon;
