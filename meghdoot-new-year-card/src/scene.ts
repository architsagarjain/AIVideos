import {random} from 'remotion';
import bulbs from '../public/art/bulbs.json';
import {bar, BAR, H, inOut, mix, out, seg, soft, spring, W} from './theme';
import {T} from './time';

// The illustrated yard, drawn on one canvas: a pure function of the frame.
export type Art = Record<'sky' | 'yard' | 'crane' | 'spider' | 'truck' | 'num' | 'boom' | 'logo', HTMLImageElement>;
type Ctx = CanvasRenderingContext2D;
type Name = 'yard' | 'crane' | 'spider' | 'truck' | 'num' | 'boom';
const B = bulbs as unknown as Record<Name, number[][]>;

const glow = (c: Ctx, x: number, y: number, r: number, rgb: string, a: number) => {
  if (a <= 0.01) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.35, `rgba(${rgb},${a * 0.35})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
};

// Fairy lights: every bulb found in the artwork twinkles on its own.
const twinkle = (c: Ctx, n: Name, f: number, size: number, on = 1) => {
  c.save();
  c.globalCompositeOperation = 'lighter';
  B[n].forEach(([x, y], i) => {
    const p = random(`${n}${i}`);
    const w = 0.5 + 0.5 * Math.sin(f * (0.13 + p * 0.12) + p * 40);
    glow(c, x, y, size * (0.8 + 0.5 * w), '255,190,80', on * (0.12 + 0.55 * w * w));
  });
  c.restore();
};

const shadow = (c: Ctx, x: number, y: number, w: number, h: number, a = 0.34) => {
  c.save();
  c.translate(x, y);
  c.scale(w / 2, h / 2);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(70,44,52,${a})`);
  g.addColorStop(0.6, `rgba(70,44,52,${a * 0.6})`);
  g.addColorStop(1, 'rgba(70,44,52,0)');
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
};

const wheel = (c: Ctx, im: HTMLImageElement, x: number, y: number, r: number, a: number) => {
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.clip();
  c.translate(x, y);
  c.rotate(a);
  c.drawImage(im, x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4, -r - 2, -r - 2, r * 2 + 4, r * 2 + 4);
  c.restore();
};

// ---- fireworks -------------------------------------------------------------
const FIRE: [number, number, number, number, string, string][] = [
  // beat (in bars), x, y, radius, outer, inner
  [2.0, 170, 190, 190, '#FFC94D', '#FFF3D0'], [2.5, 800, 150, 200, '#FF8A4C', '#FFE1A8'], [3.0, 470, 150, 180, '#FFF3D0', '#FFC94D'], [3.5, 900, 190, 200, '#FF9BB0', '#FFF3D0'],
  [4.0, 150, 200, 180, '#FF8A4C', '#FFE1A8'], [4.5, 760, 160, 210, '#FFC94D', '#FFF3D0'], [5.0, 520, 150, 190, '#FF9BB0', '#FFF3D0'], [5.5, 900, 200, 210, '#FFF3D0', '#FF8A4C'],
  [6.0, 540, 330, 520, '#FFC94D', '#FFF3D0'], [6.02, 160, 150, 260, '#FF8A4C', '#FFE1A8'], [6.06, 930, 170, 270, '#FF9BB0', '#FFF3D0'], [6.25, 90, 560, 230, '#FFF3D0', '#FFC94D'], [6.3, 1000, 560, 230, '#FF8A4C', '#FFE1A8'],
  [6.5, 40, 250, 210, '#FF9BB0', '#FFF3D0'], [6.55, 1045, 240, 210, '#FFC94D', '#FFF3D0'], [6.75, 60, 640, 210, '#FFC94D', '#FFF3D0'], [6.8, 1030, 640, 210, '#FFF3D0', '#FF9BB0'],
  [7.0, 40, 300, 230, '#FF8A4C', '#FFE1A8'], [7.03, 1045, 300, 230, '#FFC94D', '#FFF3D0'], [7.25, 80, 600, 230, '#FF9BB0', '#FFF3D0'], [7.3, 1000, 590, 230, '#FFF3D0', '#FFC94D'],
  [7.5, 200, 120, 220, '#FFC94D', '#FFF3D0'], [7.55, 900, 190, 220, '#FF8A4C', '#FFE1A8'],
  [8.0, 120, 1010, 230, '#FFF3D0', '#FFC94D'], [8.05, 970, 990, 230, '#FF8A4C', '#FFE1A8'], [8.35, 130, 130, 150, '#FFC94D', '#FFF3D0'], [8.4, 960, 120, 150, '#FF9BB0', '#FFF3D0'],
];
const fireworks = (c: Ctx, f: number) => {
  c.save();
  c.lineCap = 'round';
  FIRE.forEach(([b, x, y, R, c1, c2], bi) => {
    const d = f - Math.round(b * BAR);
    if (d < -14 || d > 52) return;
    if (d < 0) {
      // the rocket climbs with a wobbly tail
      if (b === 6.0) return;
      const p = out((d + 14) / 14);
      const Y = mix(y + 420, y, p);
      for (let i = 0; i < 9; i++) {
        c.globalAlpha = (1 - i / 9) * 0.8;
        c.fillStyle = c1;
        c.beginPath();
        c.arc(x + Math.sin((Y + i * 16) * 0.05) * 4, Y + i * 13, 4.5 - i * 0.4, 0, 7);
        c.fill();
      }
      return;
    }
    const fade = Math.max(0, 1 - Math.pow(d / 52, 2.4));
    c.globalAlpha = 1;
    glow(c, x, y, R * 1.2, '255,222,160', 0.62 * Math.exp(-d / 11));
    const big = R > 400;
    const at = (q: number) => 1 - Math.exp(-Math.max(0, q) / 7.5);
    const rings: [number, number, string][] = big ? [[30, 1, c1], [30, 0.76, '#FF8A4C'], [22, 0.52, c2]] : [[22, 1, c1], [18, 0.68, c2], [10, 0.38, c1]];
    rings.forEach(([n, k, col], ri) => {
      for (let i = 0; i < n; i++) {
        const j = random(`${bi}-${ri}-${i}`);
        const a = ((i + ri * 0.5 + (j - 0.5) * 0.35) / n) * Math.PI * 2;
        const rr = R * k * (0.92 + 0.12 * j);
        const P = (q: number): [number, number] => [x + Math.cos(a) * rr * at(q), y + Math.sin(a) * rr * at(q) + Math.max(0, q) ** 2 * 0.035];
        const [x0, y0] = P(d - 7);
        const [x1, y1] = P(d);
        const lw = (big ? 10 : 7.5) * (1 - d / 75);
        // a brown under-stroke gives the inked, storybook edge
        for (const [cc, ww, al] of [['#8A3B1B', lw + 2.6, 0.35], [col, lw, 1]] as const) {
          c.globalAlpha = fade * al;
          c.strokeStyle = cc;
          c.lineWidth = ww;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.stroke();
        }
        if (d > 16 && (i + ri) % 3 === 0) {
          // tips turn into little stars
          const s = (7 + 6 * j) * (0.6 + 0.4 * Math.sin(f * 0.8 + j * 30)) * fade;
          c.globalAlpha = fade;
          c.fillStyle = '#FFF7E0';
          c.beginPath();
          for (let q = 0; q < 8; q++) c.lineTo(x1 + Math.cos((q * Math.PI) / 4) * (q % 2 ? s * 0.3 : s), y1 + Math.sin((q * Math.PI) / 4) * (q % 2 ? s * 0.3 : s));
          c.fill();
        }
      }
    });
  });
  c.restore();
};

// ---- marigold petals -------------------------------------------------------
export const petals = (c: Ctx, f: number) => {
  for (let i = 0; i < 64; i++) {
    const r = (k: string) => random(`p${k}${i}`);
    const start = i < 12 ? bar(2.4) + r('s') * 120 : T.burst + r('s') * 70;
    const d = f - start;
    if (d < 0) continue;
    const y = -40 + d * (4.6 + 4 * r('v'));
    if (y > H + 40) continue;
    const x = r('x') * W + Math.sin(d * 0.06 + r('q') * 9) * 46;
    const s = 9 + 9 * r('z');
    c.save();
    c.translate(x, y);
    c.rotate(d * (0.05 + 0.05 * r('w')) + r('a') * 6);
    c.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(d * 0.09 + r('t') * 6)));
    c.beginPath();
    c.moveTo(0, s);
    c.bezierCurveTo(-s * 1.1, s * 0.2, -s * 0.7, -s, 0, -s * 0.75);
    c.bezierCurveTo(s * 0.7, -s, s * 1.1, s * 0.2, 0, s);
    c.fillStyle = ['#F58A1F', '#FFB52E', '#F1682B', '#FFD166'][i % 4];
    c.fill();
    c.strokeStyle = 'rgba(122,52,16,0.65)';
    c.lineWidth = 1.6;
    c.stroke();
    c.restore();
  }
};

// ---- the scene -------------------------------------------------------------
const TRUCK = {s: 0.66, x: 45, y: 650, wheels: [[102, 677, 51], [230, 677, 51], [358, 677, 51], [485, 677, 51], [612, 677, 51], [841, 676, 55], [967, 676, 55], [1316, 676, 55]]};
const BOOM = {s: 0.42, x: 236, y: 986, wheels: [[672, 697, 104], [1281, 697, 104]]};
const NUM = {s: 0.3, x: 53, y: 791};
const CRANE = {s: 0.5, x: 271, y: 221};
const HOOK_X = 286;

// hold a steady speed, then brake gently
const roll = (f: number, [a, b]: readonly number[]) => {
  const p = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return p < 0.55 ? p * 1.29 : 1 - Math.pow((1 - p) / 0.45, 2) * 0.2905;
};

const sprite = (c: Ctx, im: HTMLImageElement, x: number, y: number, s: number, fn: () => void) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.drawImage(im, 0, 0);
  fn();
  c.restore();
};

export const drawSky = (c: Ctx, A: Art, f: number) => {
  const t = inOut(seg(f, T.tilt[0], T.tilt[1], (n) => n));
  c.drawImage(A.sky, -50, mix(-300, -4, t) + f * 0.01, 1180, 1770);
  // dusk deepens as the show begins, so the fireworks glow
  const dusk = seg(f, bar(1.6), bar(2.6), inOut);
  const g = c.createLinearGradient(0, 0, 0, 900);
  g.addColorStop(0, `rgba(8,34,92,${0.62 * dusk})`);
  g.addColorStop(0.55, `rgba(28,52,128,${0.34 * dusk})`);
  g.addColorStop(1, 'rgba(60,60,140,0)');
  c.fillStyle = g;
  c.fillRect(-20, -20, W + 40, 960);
  if (f >= bar(2) - 14) fireworks(c, f);
};

export const drawYard = (c: Ctx, A: Art, f: number) => {
  const tilt = inOut(seg(f, T.tilt[0], T.tilt[1], (n) => n)) * 1200;
  if (tilt >= 1199) return;
  c.save();
  c.translate(0, tilt);

  // lights come on as the card opens
  const on = seg(f, T.open + 22, T.open + 60, (n) => n);
  const flick = on >= 1 ? 1 : on * (0.7 + 0.3 * Math.sin(f * 2.1));
  sprite(c, A.yard, 0, 0, W / 1024, () => {
    twinkle(c, 'yard', f, 17, flick);
  });

  // spider lift, then crane, glide in on their tracks from the right
  const sp = roll(f, T.spider);
  if (sp > 0) {
    const x = mix(1130, 727, sp);
    shadow(c, x + 170, 908, 360, 40);
    sprite(c, A.spider, x, 416, 0.34, () => twinkle(c, 'spider', f, 34));
  }
  const cr = roll(f, T.crane);
  const cx = mix(1110, CRANE.x, cr);
  if (cr > 0) {
    shadow(c, cx + 270, 918, 470, 52);
    // the pendant line from the gantry to the boom tip
    c.strokeStyle = 'rgba(52,30,34,0.85)';
    c.lineWidth = 1.8;
    for (const k of [0, 5]) {
      c.beginPath();
      c.moveTo(cx + 745 * 0.5 + k, CRANE.y + 765 * 0.5);
      c.lineTo(cx + 62 * 0.5 + k * 0.4, CRANE.y + 92 * 0.5);
      c.stroke();
    }
    sprite(c, A.crane, cx, CRANE.y, CRANE.s, () => twinkle(c, 'crane', f, 26));
  }

  // truck and trailer bring in 2027
  const tr = roll(f, T.truck);
  const tx = mix(-1000, TRUCK.x, tr);
  const moving = tr > 0 && tr < 1;
  const bob = moving ? Math.sin(f * 0.9) * 1.3 : 0;
  // settle back on the springs as it stops
  const dip = f > T.truck[1] - 6 ? Math.exp(-(f - T.truck[1] + 6) / 7) * Math.sin((f - T.truck[1] + 6) * 0.5) * 2.4 : 0;

  // the lift
  const lp = seg(f, T.lift[0], T.lift[1], soft);
  const rise = lp * 505;
  const free = f >= T.lift[0];
  const hero = spring(f - T.burst + 2, 6.5, 0.26);
  const swing = free ? Math.sin((f - T.lift[0]) * 0.085) * 0.022 * Math.min(1, (f - T.lift[0]) / 20) * (1 - Math.min(1, Math.max(0, hero))) : 0;
  const nx = tx + (NUM.x - TRUCK.x);
  const ny = NUM.y + (free ? -rise : bob + dip);

  if (tr > 0) {
    shadow(c, tx + 495, 1128, 1010, 60, 0.4);
    // headlight beam
    c.save();
    c.translate(tx + 1470 * TRUCK.s, TRUCK.y + 640 * TRUCK.s);
    const g = c.createLinearGradient(0, 0, 190, 0);
    g.addColorStop(0, 'rgba(255,226,140,0.75)');
    g.addColorStop(1, 'rgba(255,226,140,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -7);
    c.lineTo(190, -34);
    c.lineTo(190, 60);
    c.lineTo(0, 9);
    c.fill();
    c.restore();
    sprite(c, A.truck, tx, TRUCK.y, TRUCK.s, () => {
      const a = -(TRUCK.x - tx) / (55 * TRUCK.s);
      if (moving) TRUCK.wheels.forEach(([x, y, r]) => wheel(c, A.truck, x, y, r, a));
      // the real logo on the blank panel
      const lw = 338;
      c.drawImage(A.logo, 951 - lw / 2, 525 - (lw * 217) / 965 / 2, lw, (lw * 217) / 965);
      twinkle(c, 'truck', f, 24);
    });
  }

  // boom lift rolls in at the front
  const bo = roll(f, T.boom);
  if (bo > 0) {
    const x = mix(1130, BOOM.x, bo);
    shadow(c, x + 400, 1320, 470, 46, 0.42);
    sprite(c, A.boom, x, BOOM.y, BOOM.s, () => {
      if (bo < 1) BOOM.wheels.forEach(([wx, wy, r]) => wheel(c, A.boom, wx, wy, r, (x - BOOM.x) / (104 * BOOM.s)));
      twinkle(c, 'boom', f, 30);
    });
  }

  // hook, slings and the number itself
  const tipY = CRANE.y + 52;
  const down = seg(f, T.hook[0], T.hook[1], inOut);
  const pivot = {x: HOOK_X, y: tipY};
  const show = 1 - Math.min(1, Math.max(0, (f - T.burst + 2) / 5));
  c.save();
  c.translate(pivot.x, pivot.y);
  c.rotate(swing);
  c.translate(-pivot.x, -pivot.y);
  const hookRest = mix(tipY + 70, NUM.y + 38, down) - rise;
  if (cr >= 1 && show > 0) {
    c.globalAlpha = show;
    c.strokeStyle = '#33262B';
    c.lineWidth = 2.6;
    for (const k of [-4, 4]) {
      c.beginPath();
      c.moveTo(HOOK_X + k, tipY);
      c.lineTo(HOOK_X + k, hookRest - 26);
      c.stroke();
    }
    if (f >= T.hook[1]) {
      c.lineWidth = 3;
      for (const [ax, ay] of [[262, 345], [660, 345], [935, 345], [1240, 350]]) {
        c.beginPath();
        c.moveTo(HOOK_X, hookRest + 10);
        c.lineTo(nx + ax * NUM.s, ny + ay * NUM.s);
        c.stroke();
      }
    }
    // hook block
    c.fillStyle = '#F1682B';
    c.strokeStyle = '#33262B';
    c.lineWidth = 2.4;
    c.beginPath();
    c.roundRect(HOOK_X - 13, hookRest - 30, 26, 27, 6);
    c.fill();
    c.stroke();
    c.lineWidth = 5;
    c.beginPath();
    c.arc(HOOK_X, hookRest + 7, 8, -Math.PI / 2, Math.PI * 0.85);
    c.stroke();
    c.globalAlpha = 1;
  }
  if (tr > 0) {
    // at the burst the number leaps to the centre of the sky
    const hs = mix(NUM.s, 0.64, hero);
    const mx = mix(nx + 780 * NUM.s, W / 2, Math.min(1.02, hero));
    const my = mix(ny + 560 * NUM.s, 420 + Math.sin((f - T.burst) * 0.06) * 5, hero);
    c.translate(mx, my);
    c.scale(hs, hs);
    c.translate(-780, -560);
    if (hero > 0.3) {
      c.shadowColor = 'rgba(20,40,90,0.38)';
      c.shadowBlur = 34;
      c.shadowOffsetY = 16;
    }
    c.drawImage(A.num, 0, 0);
    c.shadowColor = 'transparent';
    twinkle(c, 'num', f, 46);
  }
  c.restore();
  c.restore();
};
