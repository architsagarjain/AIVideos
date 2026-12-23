import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {C, HEIGHT, WIDTH} from './theme';
import {seg} from './ui';

// First light of the new year: a bright sky, a rising sun, fireworks.
const BURSTS = [
  {t: 1, x: 150, y: 300, r: 330, c: C.orange}, {t: 5, x: 940, y: 330, r: 350, c: C.blue}, {t: 14, x: 120, y: 760, r: 260, c: C.blue}, {t: 20, x: 970, y: 780, r: 280, c: C.orange},
  {t: 40, x: 930, y: 260, r: 320, c: '#F5A300'}, {t: 46, x: 170, y: 420, r: 340, c: C.blue}, {t: 62, x: 960, y: 700, r: 290, c: C.blue}, {t: 68, x: 110, y: 740, r: 280, c: C.orange},
  {t: 80, x: 140, y: 280, r: 340, c: '#F5A300'}, {t: 85, x: 950, y: 340, r: 350, c: C.orange}, {t: 102, x: 120, y: 700, r: 280, c: C.blue}, {t: 108, x: 960, y: 760, r: 280, c: '#F5A300'}, {t: 122, x: 920, y: 280, r: 340, c: C.blue}, {t: 128, x: 160, y: 360, r: 340, c: C.orange},
];
export const Dawn: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.clearRect(0, 0, WIDTH, HEIGHT);
    c.lineCap = 'round';
    BURSTS.forEach((b, bi) => {
      const d = f - b.t;
      if (d < 0 || d > 46) return;
      const fade = Math.max(0, 1 - Math.pow(d / 46, 2.2));
      const at = (q: number) => 1 - Math.exp(-Math.max(0, q) / 8);
      for (let i = 0; i < 96; i++) {
        const a = random(`a${bi}-${i}`) * Math.PI * 2;
        const v = 0.35 + 0.65 * Math.sqrt(random(`v${bi}-${i}`));
        const P = (q: number) => [b.x + Math.cos(a) * b.r * v * at(q), b.y + Math.sin(a) * b.r * v * at(q) + Math.max(0, q) ** 2 * 0.045];
        const [x1, y1] = P(d);
        const [x0, y0] = P(d - 10);
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, `${b.c}00`);
        g.addColorStop(1, b.c);
        c.globalAlpha = fade * (0.7 + 0.3 * random(`o${bi}-${i}`));
        c.strokeStyle = g;
        c.lineWidth = 7 * (1 - d / 70);
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x1, y1, 3, 0, 7);
        c.fill();
      }
    });
    c.globalAlpha = 1;
  });
  const up = seg(f, 0, 60);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #CFE8F5 0%, #EAF5FA 26%, #FFF1E4 48%, #FFD9BC 66%, #FFCBA6 73%, #FBE6D8 80%, #F4F4F6 90%, #F4F4F6 100%)'}}>
      <div style={{position: 'absolute', left: 540 - 620, top: 1010 - 620 - up * 330, width: 1240, height: 1240, background: 'radial-gradient(closest-side, #FFFFFF 0%, #FFF8EC 24%, rgba(255,226,186,0.75) 42%, rgba(255,205,160,0) 100%)'}} />
      <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}} />
    </AbsoluteFill>
  );
};
