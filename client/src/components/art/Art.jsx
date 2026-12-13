import { useId } from 'react';

/**
 * CareerPilot illustration set — original, code-drawn SVG art.
 * Decorative only (aria-hidden); never shows scores or user data.
 */

// eslint-disable-next-line react-refresh/only-export-components
export const TOOL_THEME = {
  analyzer: { accent: '#2f57e4', soft: '#e9eefd', mid: '#c9d5fb', ink: '#1e389d', tile: 'bg-brand-50 text-brand-600 ring-brand-100' },
  tailor: { accent: '#d9772b', soft: '#fcefe3', mid: '#f6d2b1', ink: '#8f4512', tile: 'bg-orange-50 text-orange-600 ring-orange-100' },
  interview: { accent: '#13875c', soft: '#e2f3ea', mid: '#b8e2cc', ink: '#0d6142', tile: 'bg-emerald-50 text-emerald-700 ring-emerald-100' },
};

const NAVY = '#0d1628';

function Sparkle({ x, y, s = 1, fill = '#fff', opacity = 1 }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-9C1.2-1.2 1.2-1.2 9 0 1.2 1.2 1.2 1.2 0 9-1.2 1.2-1.2 1.2-9 0-1.2-1.2-1.2-1.2 0-9Z" fill={fill} opacity={opacity} />;
}

function useIds() {
  const id = useId().replace(/:/g, '');
  return { shadow: `sh${id}`, dots: `dt${id}`, glow: `gl${id}`, fade: `fd${id}` };
}

function Defs({ ids, accent, dark = false }) {
  return (
    <defs>
      <filter id={ids.shadow} x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor={dark ? '#000' : NAVY} floodOpacity={dark ? 0.45 : 0.14} />
      </filter>
      <pattern id={ids.dots} width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="1.5" cy="1.5" r="1.1" fill={accent} opacity={dark ? 0.35 : 0.22} />
      </pattern>
      <linearGradient id={ids.glow} x1="0" x2="1">
        <stop offset="0" stopColor={accent} stopOpacity="0" />
        <stop offset="0.5" stopColor={accent} stopOpacity="0.9" />
        <stop offset="1" stopColor={accent} stopOpacity="0" />
      </linearGradient>
      <linearGradient id={ids.fade} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={accent} stopOpacity="0.18" />
        <stop offset="1" stopColor={accent} stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

/** Resume page with placeholder text lines. */
function Doc({ x, y, w = 120, h = 150, rot = 0, accent, ids, faded = false, highlight = [] }) {
  const lx = x + 14;
  const lw = w - 28;
  const lines = [0.92, 0.78, 0.86, 0.64, 0.9, 0.72, 0.84];
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`} filter={`url(#${ids.shadow})`}>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#fff" />
      <circle cx={lx + 7} cy={y + 18} r="7" fill={faded ? '#e6e3db' : accent} opacity={faded ? 1 : 0.9} />
      <rect x={lx + 20} y={y + 12} width={lw * 0.5} height="5" rx="2.5" fill={faded ? '#d4d0c6' : NAVY} />
      <rect x={lx + 20} y={y + 21} width={lw * 0.34} height="3.5" rx="1.75" fill="#d4d0c6" />
      <rect x={lx} y={y + 38} width={lw * 0.3} height="3.5" rx="1.75" fill={faded ? '#d4d0c6' : accent} opacity="0.8" />
      {lines.map((f, i) => {
        const ly = y + 48 + i * 11.5;
        if (ly > y + h - 12) return null;
        const hl = highlight.includes(i);
        return (
          <g key={i}>
            {hl && <rect x={lx - 3} y={ly - 3} width={lw * f + 6} height="9" rx="3" fill={accent} opacity="0.16" />}
            <rect x={lx} y={ly} width={lw * f} height="3.5" rx="1.75" fill={hl ? accent : '#e1ddd4'} opacity={hl ? 0.75 : 1} />
          </g>
        );
      })}
    </g>
  );
}

function Pill({ x, y, w, label, dot, ids, dark = false }) {
  return (
    <g filter={`url(#${ids.shadow})`}>
      <rect x={x} y={y} width={w} height="24" rx="12" fill={dark ? '#1f2d49' : '#fff'} />
      <circle cx={x + 13} cy={y + 12} r="4" fill={dot} />
      <text x={x + 23} y={y + 16} fontSize="10" fontFamily="Inter, sans-serif" fontWeight="600" fill={dark ? '#fff' : '#222836'}>
        {label}
      </text>
    </g>
  );
}

function Check({ cx, cy, r = 9, fill }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <path d={`M${cx - r * 0.42} ${cy + r * 0.02}l${r * 0.3} ${r * 0.3} ${r * 0.55}-${r * 0.6}`} fill="none" stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Backdrop({ ids, t, w = 320, h = 200, rounded = true }) {
  return (
    <>
      <rect width={w} height={h} rx={rounded ? 18 : 0} fill={t.soft} />
      <rect width={w} height={h} rx={rounded ? 18 : 0} fill={`url(#${ids.dots})`} />
      <circle cx={w * 0.86} cy={h * 0.12} r={h * 0.55} fill="none" stroke={t.accent} strokeOpacity="0.12" />
      <circle cx={w * 0.86} cy={h * 0.12} r={h * 0.36} fill="none" stroke={t.accent} strokeOpacity="0.12" />
    </>
  );
}

/* ------------------------------------------------------------------ */

export function AnalyzerArt({ className = '', bare = false }) {
  const ids = useIds();
  const t = TOOL_THEME.analyzer;
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      {!bare && <Backdrop ids={ids} t={t} />}
      <Doc x={92} y={30} w={124} h={152} rot={-5} accent={t.accent} ids={ids} highlight={[1, 4]} />
      {/* scan beam */}
      <g transform="rotate(-5 154 106)">
        <rect x={78} y={104} width={152} height="2" fill={`url(#${ids.glow})`} />
        <rect x={92} y={106} width={124} height="22" fill={`url(#${ids.fade})`} />
      </g>
      {/* gauge card */}
      <g filter={`url(#${ids.shadow})`}>
        <rect x={206} y={22} width={88} height={78} rx="14" fill="#fff" />
      </g>
      <circle cx={250} cy={56} r={20} fill="none" stroke="#ece9e2" strokeWidth="6" />
      <circle cx={250} cy={56} r={20} fill="none" stroke={t.accent} strokeWidth="6" strokeLinecap="round" strokeDasharray="125.7" strokeDashoffset="32" transform="rotate(-90 250 56)" />
      <Check cx={250} cy={56} r={9} fill={NAVY} />
      <rect x={226} y={84} width={48} height="4" rx="2" fill="#e1ddd4" />
      {/* magnifier */}
      <g transform="translate(60 120)" filter={`url(#${ids.shadow})`}>
        <circle r="20" fill="#fff" />
        <circle r="9" fill="none" stroke={NAVY} strokeWidth="3" />
        <path d="M6.5 6.5l7 7" stroke={NAVY} strokeWidth="3.4" strokeLinecap="round" />
      </g>
      <Pill x={176} y={150} w={92} label="ATS-friendly" dot="#13875c" ids={ids} />
      <Sparkle x={52} y={52} s={0.9} fill={t.accent} />
      <Sparkle x={286} y={130} s={0.6} fill={t.accent} opacity={0.7} />
      <Sparkle x={74} y={78} s={0.45} fill={NAVY} opacity={0.5} />
    </svg>
  );
}

export function TailorArt({ className = '', bare = false }) {
  const ids = useIds();
  const t = TOOL_THEME.tailor;
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      {!bare && <Backdrop ids={ids} t={t} />}
      <g opacity="0.85">
        <Doc x={40} y={44} w={104} h={132} rot={-8} accent={t.accent} ids={ids} faded />
      </g>
      <Doc x={170} y={28} w={116} h={148} rot={4} accent={t.accent} ids={ids} highlight={[0, 2, 5]} />
      {/* transform arrow */}
      <path d="M118 34 C 140 8, 176 8, 190 22" fill="none" stroke={t.accent} strokeWidth="2.4" strokeDasharray="4 5" strokeLinecap="round" />
      <path d="M182 14l9 8-11 4" fill="none" stroke={t.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(150 98)" filter={`url(#${ids.shadow})`}>
        <circle r="17" fill={NAVY} />
        <path d="M-6 6 6-6M2-7h5v5" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-8-3l2-5 2 5" stroke={t.mid} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <Pill x={20} y={150} w={84} label="Keyword" dot="#13875c" ids={ids} />
      <Pill x={204} y={162} w={92} label="Rewritten" dot={t.accent} ids={ids} />
      <Sparkle x={292} y={36} s={0.8} fill={t.accent} />
      <Sparkle x={30} y={30} s={0.55} fill={NAVY} opacity={0.45} />
    </svg>
  );
}

export function InterviewArt({ className = '', bare = false }) {
  const ids = useIds();
  const t = TOOL_THEME.interview;
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      {!bare && <Backdrop ids={ids} t={t} />}
      {/* question bubble */}
      <g filter={`url(#${ids.shadow})`}>
        <path d="M40 34h150a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14H74l-16 14v-14H40a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14Z" fill={NAVY} />
      </g>
      <circle cx={52} cy={58} r={10} fill={t.accent} />
      <text x={52} y={62} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif" fill="#fff">
        ?
      </text>
      <rect x={70} y={52} width={110} height="5" rx="2.5" fill="#fff" opacity="0.9" />
      <rect x={70} y={63} width={84} height="4" rx="2" fill="#fff" opacity="0.4" />
      <rect x={40} y={80} width={120} height="4" rx="2" fill="#fff" opacity="0.4" />
      {/* answer bubble */}
      <g filter={`url(#${ids.shadow})`}>
        <path d="M130 108h150a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14h-18v14l-16-14H130a14 14 0 0 1-14-14v-34a14 14 0 0 1 14-14Z" fill="#fff" />
      </g>
      {[0.9, 0.72, 0.82].map((f, i) => (
        <rect key={i} x={132} y={122 + i * 11} width={140 * f} height="4" rx="2" fill={i === 0 ? '#c9c4b8' : '#e1ddd4'} />
      ))}
      {/* voice meter */}
      <g transform="translate(240 58)" filter={`url(#${ids.shadow})`}>
        <rect x="-34" y="-24" width="68" height="48" rx="14" fill="#fff" />
      </g>
      {[10, 18, 26, 16, 22, 12, 8].map((h, i) => (
        <rect key={i} x={213 + i * 8} y={58 - h / 2} width="4" height={h} rx="2" fill={t.accent} opacity={0.55 + (i % 3) * 0.15} />
      ))}
      <Check cx={110} cy={160} r={11} fill={t.accent} />
      <Sparkle x={294} y={30} s={0.8} fill={t.accent} />
      <Sparkle x={24} y={150} s={0.55} fill={NAVY} opacity={0.45} />
    </svg>
  );
}

const ART = { analyzer: AnalyzerArt, tailor: TailorArt, interview: InterviewArt };
export function ToolArt({ tool, className }) {
  const C = ART[tool];
  return <C className={className} />;
}

/** Decorative layer for navy panels: orbit rings, dots and sparkles. Place absolutely. */
export function NavyOrbit({ className = '' }) {
  const ids = useIds();
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <defs>
        <radialGradient id={ids.glow}>
          <stop offset="0" stopColor="#3d63ea" stopOpacity="0.45" />
          <stop offset="1" stopColor="#3d63ea" stopOpacity="0" />
        </radialGradient>
        <pattern id={ids.dots} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="#fff" opacity="0.12" />
        </pattern>
      </defs>
      <circle cx="300" cy="100" r="180" fill={`url(#${ids.glow})`} />
      <circle cx="300" cy="100" r="170" fill={`url(#${ids.dots})`} />
      {[70, 120, 170].map((r) => (
        <circle key={r} cx="300" cy="100" r={r} fill="none" stroke="#fff" strokeOpacity="0.07" />
      ))}
      <circle cx="300" cy="100" r="120" fill="none" stroke="#8aa4f7" strokeOpacity="0.35" strokeDasharray="2 10" />
      <circle cx="370" cy="190" r="2.5" fill="#fff" opacity="0.6" />
      <Sparkle x={150} y={60} s={0.9} fill="#fff" opacity={0.55} />
      <Sparkle x={360} y={250} s={0.6} fill="#8aa4f7" opacity={0.8} />
    </svg>
  );
}

/** Hero composition on navy: resume, score gauge and interview bubble floating together. */
export function HeroArt({ className = '' }) {
  const ids = useIds();
  const a = TOOL_THEME.analyzer.accent;
  return (
    <svg viewBox="0 0 420 300" className={className} aria-hidden>
      <Defs ids={ids} accent="#8aa4f7" dark />
      {[60, 110, 160].map((r) => (
        <circle key={r} cx="230" cy="150" r={r} fill="none" stroke="#fff" strokeOpacity="0.07" />
      ))}
      <circle cx="230" cy="150" r="110" fill="none" stroke="#8aa4f7" strokeOpacity="0.4" strokeDasharray="2 9" />
      <Doc x={150} y={44} w={150} h={196} rot={-4} accent={a} ids={ids} highlight={[1, 3]} />
      {/* gauge */}
      <g filter={`url(#${ids.shadow})`}>
        <rect x={290} y={40} width={100} height={92} rx="16" fill="#fff" />
      </g>
      <circle cx={340} cy={80} r={24} fill="none" stroke="#ece9e2" strokeWidth="7" />
      <circle cx={340} cy={80} r={24} fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" strokeDasharray="150.8" strokeDashoffset="36" transform="rotate(-90 340 80)" />
      <Check cx={340} cy={80} r={10} fill={NAVY} />
      <rect x={316} y={114} width={48} height="4" rx="2" fill="#e1ddd4" />
      {/* bubble */}
      <g filter={`url(#${ids.shadow})`}>
        <path d="M44 176h120a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14H82l-14 13v-13H44a14 14 0 0 1-14-14v-30a14 14 0 0 1 14-14Z" fill="#1f2d49" />
      </g>
      <circle cx={54} cy={198} r={9} fill={TOOL_THEME.interview.accent} />
      <path d="M50 198l3 3 5-6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={70} y={193} width={92} height="4.5" rx="2.25" fill="#fff" opacity="0.85" />
      <rect x={70} y={204} width={64} height="4" rx="2" fill="#fff" opacity="0.35" />
      <Pill x={262} y={214} w={104} label="Tailored to role" dot={TOOL_THEME.tailor.accent} ids={ids} />
      <Sparkle x={120} y={60} s={1} fill="#fff" opacity={0.7} />
      <Sparkle x={396} y={180} s={0.7} fill="#8aa4f7" />
      <Sparkle x={104} y={130} s={0.45} fill="#8aa4f7" opacity={0.8} />
    </svg>
  );
}

/** Empty-state art: stacked pages with a dashed slot. */
export function EmptyArt({ className = '' }) {
  const ids = useIds();
  const a = TOOL_THEME.analyzer.accent;
  return (
    <svg viewBox="0 0 220 140" className={className} aria-hidden>
      <Defs ids={ids} accent={a} />
      <ellipse cx="110" cy="128" rx="80" ry="8" fill={NAVY} opacity="0.06" />
      <rect x="62" y="22" width="96" height="104" rx="10" fill="none" stroke="#c9c4b8" strokeWidth="1.5" strokeDasharray="5 5" />
      <Doc x={40} y={30} w={76} h={92} rot={-10} accent={a} ids={ids} faded />
      <Doc x={104} y={26} w={78} h={96} rot={7} accent={a} ids={ids} highlight={[1]} />
      <Sparkle x={36} y={24} s={0.7} fill={a} />
      <Sparkle x={192} y={112} s={0.5} fill={NAVY} opacity={0.4} />
    </svg>
  );
}

/** 404 art: a dashed route that wanders off the map. */
export function RouteArt({ className = '' }) {
  const ids = useIds();
  const a = TOOL_THEME.analyzer.accent;
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden>
      <Defs ids={ids} accent={a} />
      <rect width="360" height="260" rx="22" fill={TOOL_THEME.analyzer.soft} />
      <rect width="360" height="260" rx="22" fill={`url(#${ids.dots})`} />
      <path d="M40 210 C 110 210, 90 120, 170 130 S 260 60, 320 70" fill="none" stroke={NAVY} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <circle cx="40" cy="210" r="8" fill={NAVY} />
      <g transform="translate(320 62)" filter={`url(#${ids.shadow})`}>
        <path d="M0 18C-12 4-14-2-14-8a14 14 0 0 1 28 0c0 6-2 12-14 26Z" fill={a} />
        <circle cy="-8" r="5" fill="#fff" />
      </g>
      <g transform="translate(176 128)" filter={`url(#${ids.shadow})`}>
        <circle r="22" fill="#fff" />
        <text y="7" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="20" fill={NAVY}>
          ?
        </text>
      </g>
      <Sparkle x={70} y={60} s={1} fill={a} />
      <Sparkle x={290} y={200} s={0.7} fill={NAVY} opacity={0.4} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Small scene illustrations for tip / step cards (viewBox 240x150)   */
/* ------------------------------------------------------------------ */
function SceneBg({ ids, t }) {
  return (
    <>
      <rect width="240" height="150" rx="14" fill={t.soft} />
      <rect width="240" height="150" rx="14" fill={`url(#${ids.dots})`} />
      <circle cx="205" cy="20" r="70" fill="none" stroke={t.accent} strokeOpacity="0.12" />
    </>
  );
}

/** STAR method: four stacked steps. */
export function StarArt({ className = '' }) {
  const ids = useIds();
  const t = TOOL_THEME.interview;
  const rows = [
    ['S', 0.8],
    ['T', 0.62],
    ['A', 0.9],
    ['R', 0.7],
  ];
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      <SceneBg ids={ids} t={t} />
      <g filter={`url(#${ids.shadow})`}>
        <rect x="46" y="18" width="148" height="116" rx="12" fill="#fff" />
      </g>
      {rows.map(([l, f], i) => (
        <g key={l}>
          <rect x="58" y={30 + i * 25} width="18" height="18" rx="5" fill={i === 3 ? t.accent : NAVY} />
          <text x="67" y={43 + i * 25} textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif" fill="#fff">
            {l}
          </text>
          <rect x="84" y={34 + i * 25} width={96 * f} height="4" rx="2" fill={i === 3 ? t.accent : '#d4d0c6'} opacity={i === 3 ? 0.8 : 1} />
          <rect x="84" y={42 + i * 25} width={70 * f} height="3" rx="1.5" fill="#e6e3db" />
        </g>
      ))}
      <Sparkle x={208} y={118} s={0.7} fill={t.accent} />
      <Sparkle x={30} y={36} s={0.5} fill={NAVY} opacity={0.4} />
    </svg>
  );
}

/** Quantified impact: rising bars beside a bullet. */
export function MetricsArt({ className = '' }) {
  const ids = useIds();
  const t = TOOL_THEME.analyzer;
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      <SceneBg ids={ids} t={t} />
      <g filter={`url(#${ids.shadow})`}>
        <rect x="26" y="26" width="118" height="98" rx="12" fill="#fff" />
      </g>
      {[30, 44, 38, 60, 74].map((h, i) => (
        <rect key={i} x={42 + i * 19} y={110 - h} width="12" height={h} rx="3" fill={i === 4 ? t.accent : '#d9e1fb'} />
      ))}
      <path d="M44 84 L64 72 L84 76 L104 56 L124 42" fill="none" stroke={NAVY} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M116 40h9v9" fill="none" stroke={NAVY} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <g filter={`url(#${ids.shadow})`}>
        <rect x="128" y="74" width="90" height="46" rx="10" fill={NAVY} />
      </g>
      <text x="142" y="100" fontSize="17" fontFamily="Fraunces, serif" fill="#fff">
        +[X]%
      </text>
      <rect x="142" y="106" width="56" height="3.5" rx="1.75" fill="#fff" opacity="0.35" />
      <Sparkle x={206} y={44} s={0.8} fill={t.accent} />
    </svg>
  );
}

/** Keyword matching: a job post with chips lifted into a resume. */
export function KeywordArt({ className = '' }) {
  const ids = useIds();
  const t = TOOL_THEME.tailor;
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      <SceneBg ids={ids} t={t} />
      <g filter={`url(#${ids.shadow})`}>
        <rect x="22" y="22" width="100" height="108" rx="10" fill="#fff" />
      </g>
      <rect x="32" y="32" width="40" height="5" rx="2.5" fill={NAVY} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="32" y={46 + i * 12} width={[78, 60, 70, 52, 74, 58][i]} height="3.5" rx="1.75" fill={[1, 4].includes(i) ? t.accent : '#e1ddd4'} opacity={[1, 4].includes(i) ? 0.75 : 1} />
      ))}
      <path d="M118 60 C 140 40, 150 40, 166 52" fill="none" stroke={t.accent} strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" />
      {[
        [136, 70, 70, '#13875c'],
        [148, 98, 64, t.accent],
      ].map(([x, y, w, dot], i) => (
        <g key={i} filter={`url(#${ids.shadow})`}>
          <rect x={x} y={y} width={w} height="22" rx="11" fill="#fff" />
          <circle cx={x + 12} cy={y + 11} r="4" fill={dot} />
          <rect x={x + 22} y={y + 9} width={w - 34} height="4" rx="2" fill="#c9c4b8" />
        </g>
      ))}
      <Sparkle x={214} y={30} s={0.8} fill={t.accent} />
    </svg>
  );
}

/** Upload: a page rising into a tray. */
export function UploadArt({ className = '' }) {
  const ids = useIds();
  const t = TOOL_THEME.analyzer;
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      <SceneBg ids={ids} t={t} />
      <rect x="52" y="96" width="136" height="34" rx="10" fill="none" stroke={t.accent} strokeWidth="1.6" strokeDasharray="5 5" />
      <Doc x={84} y={22} w={72} h={92} rot={-4} accent={t.accent} ids={ids} />
      <g transform="translate(168 60)" filter={`url(#${ids.shadow})`}>
        <circle r="16" fill={NAVY} />
        <path d="M0 7V-7M-6-1l6-6 6 6" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Sparkle x={40} y={40} s={0.8} fill={t.accent} />
    </svg>
  );
}

/** Review: a checklist with ticks. */
export function ReviewArt({ className = '' }) {
  const ids = useIds();
  const t = TOOL_THEME.tailor;
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      <SceneBg ids={ids} t={t} />
      <g filter={`url(#${ids.shadow})`}>
        <rect x="50" y="20" width="140" height="112" rx="12" fill="#fff" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {i < 3 ? <Check cx={68} cy={40 + i * 24} r={7} fill={i === 2 ? t.accent : '#13875c'} /> : <circle cx="68" cy={40 + i * 24} r="6.5" fill="none" stroke="#c9c4b8" strokeWidth="1.5" />}
          <rect x="82" y={37 + i * 24} width={[86, 70, 92, 60][i]} height="4" rx="2" fill={i === 3 ? '#e1ddd4' : '#c9c4b8'} />
        </g>
      ))}
      <Sparkle x={206} y={116} s={0.8} fill={t.accent} />
      <Sparkle x={32} y={30} s={0.5} fill={NAVY} opacity={0.4} />
    </svg>
  );
}

/** Practice: a timer ring beside a microphone. */
export function PracticeArt({ className = '' }) {
  const ids = useIds();
  const t = TOOL_THEME.interview;
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden>
      <Defs ids={ids} accent={t.accent} />
      <SceneBg ids={ids} t={t} />
      <g filter={`url(#${ids.shadow})`}>
        <circle cx="96" cy="76" r="44" fill="#fff" />
      </g>
      <circle cx="96" cy="76" r="32" fill="none" stroke="#ece9e2" strokeWidth="7" />
      <circle cx="96" cy="76" r="32" fill="none" stroke={t.accent} strokeWidth="7" strokeLinecap="round" strokeDasharray="201" strokeDashoffset="60" transform="rotate(-90 96 76)" />
      <rect x="89" y="60" width="14" height="22" rx="7" fill={NAVY} />
      <path d="M84 76a12 12 0 0 0 24 0M96 88v6" stroke={NAVY} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <g filter={`url(#${ids.shadow})`}>
        <rect x="150" y="48" width="66" height="56" rx="12" fill={NAVY} />
      </g>
      {[12, 22, 30, 18, 26].map((h, i) => (
        <rect key={i} x={162 + i * 9} y={76 - h / 2} width="4.5" height={h} rx="2.25" fill={i % 2 ? '#fff' : t.mid} />
      ))}
      <Sparkle x={208} y={124} s={0.7} fill={t.accent} />
    </svg>
  );
}
