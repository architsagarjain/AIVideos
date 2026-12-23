import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, DISPLAY, HEIGHT, HIT, ROAD_Y, WIDTH, gradient, photo} from './theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const out = Easing.out(Easing.cubic);

// Scenes start LEAD frames before their cut so the transition finishes on the beat.
// useT() is time relative to the cut itself.
export const LEAD = 12;
const LeadContext = createContext(0);
export const LeadProvider = LeadContext.Provider;
export const useT = () => useCurrentFrame() - useContext(LeadContext);

export const Page: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill
    style={{
      backgroundColor: C.light,
      backgroundImage: `radial-gradient(circle at 100% 60%, rgba(5,133,195,0.12), transparent 45%), radial-gradient(circle at 0% 100%, rgba(241,104,43,0.14), transparent 45%)`,
    }}
  >
    {children}
  </AbsoluteFill>
);

// Photo with a slow move. Its lower (or upper) edge is cut on the logo's diagonal.
export const Photo: React.FC<{
  name: string;
  y?: number;
  h?: number;
  fx?: number | [number, number];
  fy?: number | [number, number];
  zoom?: [number, number];
  cut?: 'bottom' | 'top' | 'none';
}> = ({name, y = 0, h = 800, fx = 50, fy = 50, zoom = [1.03, 1.13], cut = 'bottom'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = frame / durationInFrames;
  const at = (v: number | [number, number]) => (Array.isArray(v) ? v[0] + (v[1] - v[0]) * p : v);
  const d = 100;
  const clip = (o: number) =>
    cut === 'bottom'
      ? `polygon(0 0, 100% 0, 100% ${h - d + o}px, 0 ${h + o}px)`
      : cut === 'top'
        ? `polygon(0 ${d - o}px, 100% ${-o}px, 100% 100%, 0 100%)`
        : undefined;
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: WIDTH, height: h}}>
      {cut !== 'none' && (
        <div style={{position: 'absolute', left: 0, right: 0, top: cut === 'top' ? -12 : 0, height: h + 12, background: gradient, clipPath: cut === 'bottom' ? clip(12) : `polygon(0 ${d}px, 100% 0, 100% 100%, 0 100%)`}} />
      )}
      <div style={{position: 'absolute', inset: 0, clipPath: clip(0), overflow: 'hidden'}}>
        <Img
          src={photo(name)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: `${at(fx)}% ${at(fy)}%`,
            transform: `scale(${zoom[0] + (zoom[1] - zoom[0]) * p})`,
            transformOrigin: `${at(fx)}% ${at(fy)}%`,
          }}
        />
      </div>
    </div>
  );
};

// Words rise into place one after another.
export const Words: React.FC<{
  text: string;
  delay?: number;
  size: number;
  weight?: number;
  color?: string;
  accent?: Record<string, string>;
  align?: 'left' | 'center';
  stagger?: number;
}> = ({text, delay = 0, size, weight = 800, color = C.ink, accent = {}, align = 'left', stagger = 2.5}) => {
  const t = useT();
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', columnGap: size * 0.25, justifyContent: align === 'center' ? 'center' : 'flex-start', fontFamily: DISPLAY, fontWeight: weight, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.02em', color}}>
      {text.split(' ').map((w, i) => {
        const p = interpolate(t, [delay + i * stagger, delay + i * stagger + 12], [0, 1], {...clamp, easing: out});
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.1, marginBottom: -size * 0.1}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 115}%)`, color: accent[w]}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const Label: React.FC<{text: string; delay?: number; color?: string; size?: number}> = ({text, delay = 0, color = C.blue, size = 28}) => {
  const t = useT();
  const p = interpolate(t, [delay, delay + 12], [0, 1], {...clamp, easing: out});
  return (
    <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: size, letterSpacing: '0.16em', textTransform: 'uppercase', color, opacity: p, transform: `translateX(${(1 - p) * -24}px)`, whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

// Crane hook block on its cable. (0,0) of the drawing is where the load hangs.
export const Hook: React.FC<{x: number; y: number; sling?: number}> = ({x, y, sling = 0}) => (
  <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y})`}>
      <path d="M-13 -170V-3000M13 -170V-3000" stroke={C.ink} strokeWidth={5} />
      {sling > 0 && <path d={`M0 -8L${-sling} 92M0 -8L${sling} 92`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />}
      <rect x={-46} y={-182} width={92} height={84} rx={16} fill={C.orange} />
      <path d="M-46 -132L-14 -182H12L-46 -98ZM-8 -98L46 -176V-140L18 -98Z" fill={C.ink} opacity={0.9} />
      <circle cx={0} cy={-140} r={15} fill={C.white} stroke={C.ink} strokeWidth={5} />
      <rect x={-9} y={-98} width={18} height={26} fill={C.ink} />
      <path d="M0 -74C0 -56 24 -50 24 -26A24 24 0 0 1 -24 -24" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
    </g>
  </svg>
);

// Vertical position of something lowered by crane: 1 = out of frame, 0 = set down at `land`.
export const lower = (t: number, start: number, land: number) =>
  interpolate(t, [start, land], [1, 0], {...clamp, easing: Easing.bezier(0.3, 0, 0.35, 1)});

// Small settling bounce after landing.
export const settle = (t: number, land: number) => (t < land ? 0 : Math.exp(-(t - land) / 4) * Math.sin((t - land) * 0.9));

// The year as a road: the truck leaves 2026 at the start and reaches 2027 on the hit.
export const Road: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, HIT], [-40, 760], clamp);
  const inP = interpolate(f, [4, 24], [1, 0], {...clamp, easing: out});
  const outP = interpolate(f, [HIT, HIT + 14], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const wheel = (cx: number) => (
    <g key={cx} transform={`translate(${cx} 50) rotate(${x * 6})`}>
      <circle r={9} fill={C.ink} />
      <circle r={3.5} fill={C.white} />
      <path d="M-7 0H7" stroke={C.white} strokeWidth={1.5} />
    </g>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: ROAD_Y, width: WIDTH, height: HEIGHT - ROAD_Y, background: C.white, transform: `translateY(${(inP + outP) * 130}px)`, boxShadow: '0 -8px 24px rgba(29,36,51,0.10)'}}>
      <svg width={WIDTH} height={92} style={{overflow: 'visible'}}>
        <path d="M0 68H1080" stroke={C.hairline} strokeWidth={8} />
        <path d={`M0 68H${x + 70}`} stroke={C.orange} strokeWidth={8} />
        <g transform={`translate(${x} ${5 + Math.sin(f * 0.7) * 0.8})`}>
          <rect x={0} y={34} width={104} height={8} rx={2} fill={C.ink} />
          <path d="M8 34L22 14H78L92 34Z" fill={C.blue} />
          <path d="M22 14L36 34L50 14L64 34L78 14" stroke={C.white} strokeWidth={3} fill="none" />
          <path d="M108 42V14Q108 10 112 10H130L142 26V42Z" fill={C.orange} />
          <path d="M118 15H128L136 26H118Z" fill={C.white} />
          {[14, 34, 54, 92, 130].map(wheel)}
        </g>
        <path d="M944 66V14" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M946 14H1050L1036 31L1050 48H946Z" fill={C.blue} />
        <text x={990} y={40} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={26} fill={C.white}>2027</text>
      </svg>
    </div>
  );
};

export const LogoPlate: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [2, 18], [0, 1], {...clamp, easing: out});
  return (
    <div style={{position: 'absolute', left: 36, top: 34, padding: '16px 24px 14px 16px', borderRadius: 20, background: 'rgba(255,255,255,0.96)', boxShadow: '0 10px 28px rgba(29,36,51,0.16)', transform: `translateY(${(1 - p) * -160}px)`}}>
      <Img src={staticFile('logo.png')} style={{width: 330, display: 'block'}} />
    </div>
  );
};

// Brand-coloured confetti thrown from both lower corners.
export const Confetti: React.FC<{at: number; count?: number}> = ({at, count = 150}) => {
  const t = useCurrentFrame() - at;
  if (t < 0) return null;
  const cols = [C.orange, C.blue, '#FFB38F', '#8CCBE8', C.ink];
  return (
    <AbsoluteFill>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${k}${i}`);
        const left = i % 2 === 0;
        const tt = t - Math.floor(r('d') * 10) - (i % 3 === 0 ? 36 : 0);
        if (tt < 0) return null;
        const drag = (1 - Math.exp(-tt * 0.055)) / 0.055;
        const x = (left ? -20 : WIDTH + 20) + (left ? 1 : -1) * (8 + r('vx') * 34) * drag + Math.sin(tt * 0.12 + i) * 14;
        const y = 1120 - (34 + r('vy') * 42) * drag + 0.105 * tt * tt + tt * 1.2;
        if (y > HEIGHT + 40) return null;
        const s = 12 + r('s') * 14;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: i % 4 === 0 ? s : s * 0.5, borderRadius: i % 4 === 0 ? s : 2, background: cols[i % cols.length], transform: `rotate(${tt * (6 + r('w') * 12)}deg) scaleY(${0.35 + 0.65 * Math.abs(Math.cos(tt * 0.2 + i))})`}} />
        );
      })}
    </AbsoluteFill>
  );
};
