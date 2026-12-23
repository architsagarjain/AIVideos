import React from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, TEXT} from './theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.76, 0, 0.24, 1);
export const io = Easing.inOut(Easing.cubic);
export const inn = Easing.in(Easing.cubic);
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const seg = (t: number, a: number, b: number, e: (n: number) => number = out) => interpolate(t, [a, b], [0, 1], {...clamp, easing: e});

// One quiet line of type. Words settle in one after another, then leave together.
export const Line: React.FC<{text: string; at: number; until?: number; size: number; color?: string; accent?: string; hot?: string; weight?: number; align?: 'center' | 'left'; shadow?: boolean}> = ({text, at, until, size, color = C.ink, accent, hot = C.orange, weight = 600, align = 'center', shadow}) => {
  const f = useCurrentFrame();
  const q = until ? seg(f, until - 7, until, inn) : 0;
  const words = accent?.split(' ') ?? [];
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: size * 0.24, fontFamily: TEXT, fontWeight: weight, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.028em', color, opacity: 1 - q, transform: `translateY(${-q * 14}px)`, textShadow: shadow ? '0 2px 30px rgba(10,14,24,0.55), 0 1px 4px rgba(10,14,24,0.35)' : undefined}}>
      {text.split(' ').map((w, i) => {
        const p = seg(f, at + i * 3, at + i * 3 + 20);
        return (
          <span key={i} style={{display: 'inline-block', opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * size * 0.55}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined, color: words.includes(w) ? hot : undefined}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const At: React.FC<{y: number; x?: number; r?: number; children: React.ReactNode}> = ({y, x = 60, r = 60, children}) => <div style={{position: 'absolute', left: x, right: r, top: y}}>{children}</div>;

export const Logo: React.FC<{white?: boolean}> = ({white}) => <Img src={staticFile(white ? 'logo_white.png' : 'logo.png')} style={{position: 'absolute', left: 48, top: 44, width: 262, filter: white ? 'drop-shadow(0 2px 14px rgba(10,14,24,0.45))' : undefined}} />;
