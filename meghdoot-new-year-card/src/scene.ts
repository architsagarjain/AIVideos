import {random} from 'remotion';
import bulbs from '../public/art/bulbs.json';
import {bar, C, FONT, H, inOut, lin, mix, out, seg, soft, W} from './theme';
import {T} from './time';

// The yard and the sky above it, drawn on one canvas: a pure function of the frame.
export type Art = Record<'sky' | 'yard' | 'crane' | 'truck' | 'num' | 'logo', HTMLImageElement>;
type Ctx = CanvasRenderingContext2D;
type Name = 'crane' | 'truck' | 'num';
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
const twinkle = (c: Ctx, n: Name, f: number, size: number) => {
  c.save();
  c.globalCompositeOperation = 'lighter';
  B[n].forEach(([x, y], i) => {
    const p = random(`${n}${i}`);
    const w = 0.5 + 0.5 * Math.sin(f * (0.1 + p * 0.08) + p * 40);
    glow(c, x, y, size, '255,190,80', 0.08 + 0.32 * w * w);
  });
  c.restore();
};
const shadow = (c: Ctx, x: number, y: number, w: number, h: number, a: number) => {
  c.save();
  c.translate(x, y);
  c.scale(w / 2, h / 2);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(60,44,62,${a})`);
  g.addColorStop(0.6, `rgba(60,44,62,${a * 0.6})`);
  g.addColorStop(1, 'rgba(60,44,62,0)');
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

// Few, large and always clear of the words. [frame, x, y, radius, colour, inner]
const GOLD = '#FFD27A', CREAM = '#FFF4DC', OR = '#FF8A4C', SKY = '#9BDCFF';
const FIRE: [number, number, number, number, string, string][] = [
  [bar(3), 830, 190, 170, GOLD, CREAM], [bar(4), 640, 150, 150, OR, GOLD],
  [T.burst, 540, 640, 640, GOLD, CREAM],
  [T.burst + 30, 150, 1080, 210, C.orange, OR], [T.burst + 30, 930, 1060, 210, C.blue, '#3FA9DC'],
  [T.burst + 60, 540, 1130, 200, C.orange, OR], [T.burst + 75, 160, 150, 150, SKY, CREAM], [T.burst + 75, 920, 150, 150, OR, GOLD],
];
const fireworks = (c: Ctx, f: number) => {
  c.save();
  c.lineCap = 'round';
  FIRE.forEach(([t, x, y, R, c1, c2], bi) => {
    const d = f - t;
    if (d < 0 || d > 58) return;
    const big = R > 400;
    const fade = Math.max(0, 1 - Math.pow(d / 58, 2));
    glow(c, x, y, R * 1.1, '255,224,165', 0.55 * Math.exp(-d / 12));
    const at = (q: number) => 1 - Math.exp(-Math.max(0, q) / 9);
    const rings: [number, number, string][] = big ? [[40, 1, c1], [40, 0.8, c2]] : [[26, 1, c1], [18, 0.62, c2]];
    rings.forEach(([n, k, col], ri) => {
      for (let i = 0; i < n; i++) {
        const j = random(`${bi}-${ri}-${i}`);
        const a = ((i + ri * 0.5 + (j - 0.5) * 0.2) / n) * Math.PI * 2;
        const rr = R * k * (0.95 + 0.08 * j);
        const P = (q: number): [number, number] => [x + Math.cos(a) * rr * at(q), y + Math.sin(a) * rr * at(q) + Math.max(0, q) ** 2 * 0.03];
        const [x0, y0] = P(d - 9);
        const [x1, y1] = P(d);
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, `${col}00`);
        g.addColorStop(1, col);
        c.globalAlpha = fade;
        c.strokeStyle = g;
        c.lineWidth = (big ? 6 : 4.5) * (1 - d / 90);
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1 + 0.01, y1);
        c.stroke();
        c.fillStyle = y > 900 && !big ? col : CREAM;
        c.beginPath();
        c.arc(x1, y1, (big ? 4.4 : 3.4) * (1 - d / 80), 0, 7);
        c.fill();
      }
    });
  });
  c.restore();
};

const TRUCK = {s: 0.66, x: 45, y: 742, wheels: [[102, 677, 51], [230, 677, 51], [358, 677, 51], [485, 677, 51], [612, 677, 51], [841, 676, 55], [967, 676, 55], [1316, 676, 55]]};
const NUM = {s: 0.3, x: 53, y: 883};
const CRANE = {s: 0.52, x: 262, y: 232};
const HOOK_X = 277;
const TIP = CRANE.y + 54;
const HERO = {s: 0.66, y: 690};

// a steady speed, then a gentle stop
const roll = (f: number, [a, b]: readonly number[]) => {
  const p = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return p < 0.55 ? p * 1.29 : 1 - Math.pow((1 - p) / 0.45, 2) * 0.2905;
};
const cam = (f: number) => seg(f, T.rise[0], T.rise[1], soft);

export const drawSky = (c: Ctx, A: Art, f: number) => {
  const t = cam(f);
  c.drawImage(A.sky, -50, mix(-300, -4, t), 1180, 1770);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(5,60,120,${mix(0.2, 0.62, t)})`);
  g.addColorStop(0.7, `rgba(5,90,150,${mix(0, 0.34, t)})`);
  g.addColorStop(1, 'rgba(5,110,170,0)');
  c.fillStyle = g;
  c.fillRect(-60, -10, W + 120, H + 20);
};

export const drawYard = (c: Ctx, A: Art, f: number) => {
  const drop = cam(f) * 1320;
  c.save();
  c.translate(0, drop);
  if (drop < 1300) {
    c.save();
    c.scale(W / 1024, W / 1024);
    // the building sits back, slightly out of focus, so the machines stand out
    c.filter = 'blur(1.6px) saturate(0.72)';
    c.drawImage(A.yard, 0, 0);
    c.filter = 'none';
    c.restore();
    const h = c.createLinearGradient(0, 480, 0, 960);
    h.addColorStop(0, 'rgba(206,214,244,0)');
    h.addColorStop(0.2, 'rgba(206,214,244,0.42)');
    h.addColorStop(0.8, 'rgba(214,214,240,0.42)');
    h.addColorStop(1, 'rgba(226,218,232,0.12)');
    c.fillStyle = h;
    c.fillRect(-60, 480, W + 120, 480);
    fireworks(c, f < T.rise[0] + 20 ? f : -1);

    shadow(c, CRANE.x + 285, CRANE.y + 728, 500, 50, 0.4);
    c.strokeStyle = 'rgba(52,30,34,0.85)';
    c.lineWidth = 1.8;
    for (const k of [0, 5]) {
      c.beginPath();
      c.moveTo(CRANE.x + 745 * CRANE.s + k, CRANE.y + 765 * CRANE.s);
      c.lineTo(CRANE.x + 62 * CRANE.s + k * 0.4, CRANE.y + 92 * CRANE.s);
      c.stroke();
    }
    c.save();
    c.translate(CRANE.x, CRANE.y);
    c.scale(CRANE.s, CRANE.s);
    c.drawImage(A.crane, 0, 0);
    twinkle(c, 'crane', f, 20);
    c.restore();
  }

  const tr = roll(f, T.truck);
  const tx = mix(-1010, TRUCK.x, tr);
  const moving = tr > 0 && tr < 1;
  const bob = moving ? Math.sin(f * 0.9) * 1.1 : 0;
  const lift = seg(f, T.lift[0], T.lift[1], inOut);
  const up = lift * 545;
  const free = f >= T.lift[0];
  const nx = tx + (NUM.x - TRUCK.x);
  const ny = NUM.y + (free ? -up : bob);
  const go = seg(f, T.rise[0], T.rise[1], soft);
  const swing = free ? Math.sin((f - T.lift[0]) * 0.08) * 0.014 * Math.min(1, (f - T.lift[0]) / 20) * (1 - go) : 0;

  if (tr > 0 && drop < 1300) {
    shadow(c, tx + 495, TRUCK.y + 478, 1010, 56, 0.42);
    c.save();
    c.translate(tx, TRUCK.y);
    c.scale(TRUCK.s, TRUCK.s);
    c.drawImage(A.truck, 0, 0);
    const a = -(TRUCK.x - tx) / (55 * TRUCK.s);
    if (moving) TRUCK.wheels.forEach(([x, y, r]) => wheel(c, A.truck, x, y, r, a));
    const lw = 338;
    c.drawImage(A.logo, 951 - lw / 2, 525 - (lw * 217) / 965 / 2, lw, (lw * 217) / 965);
    twinkle(c, 'truck', f, 18);
    c.restore();
  }

  c.save();
  c.translate(HOOK_X, TIP);
  c.rotate(swing);
  c.translate(-HOOK_X, -TIP);
  const hooked = 1 - seg(f, T.rise[0], T.rise[0] + 5, lin);
  const hookY = mix(TIP + 74, NUM.y + 38, seg(f, T.hook[0], T.hook[1], inOut)) - (free ? up : 0);
  if (drop < 1300) {
    c.strokeStyle = '#33262B';
    c.lineWidth = 2.6;
    for (const k of [-4, 4]) {
      c.beginPath();
      c.moveTo(HOOK_X + k, TIP);
      c.lineTo(HOOK_X + k, hookY - 26);
      c.stroke();
    }
    if (f >= T.hook[1] && hooked > 0) {
      c.globalAlpha = hooked;
      c.lineWidth = 3;
      for (const [ax, ay] of [[262, 345], [660, 345], [935, 345], [1240, 350]]) {
        c.beginPath();
        c.moveTo(HOOK_X, hookY + 10);
        c.lineTo(nx + ax * NUM.s, ny + ay * NUM.s);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = C.orange;
    c.lineWidth = 2.4;
    c.beginPath();
    c.roundRect(HOOK_X - 13, hookY - 30, 26, 27, 6);
    c.fill();
    c.stroke();
    c.lineWidth = 5;
    c.beginPath();
    c.arc(HOOK_X, hookY + 7, 8, -Math.PI / 2, Math.PI * 0.85);
    c.stroke();
  }
  c.restore();
  c.restore();

  // 2027 leaves the hook and rises with the camera into the open sky
  if (f >= T.rise[0] + 20) fireworks(c, f);
  if (tr > 0) {
    const pop = f < T.burst ? 0 : Math.exp(-(f - T.burst) / 7) * Math.sin((f - T.burst) * 0.42) * 0.06;
    const s = mix(NUM.s, HERO.s, go) * (1 + pop);
    c.save();
    c.translate(HOOK_X * (1 - go), TIP * (1 - go));
    c.rotate(swing);
    c.translate(-HOOK_X * (1 - go), -TIP * (1 - go));
    c.translate(mix(nx + 780 * NUM.s, W / 2, go), mix(ny + 560 * NUM.s, HERO.y + Math.sin((f - T.burst) * 0.05) * 5 * go, go));
    c.scale(s, s);
    c.translate(-780, -560);
    if (go > 0.2) {
      c.shadowColor = 'rgba(4,40,84,0.4)';
      c.shadowBlur = 40;
      c.shadowOffsetY = 20;
    }
    c.drawImage(A.num, 0, 0);
    c.shadowColor = 'transparent';
    twinkle(c, 'num', f, 36);
    c.restore();
  }

  // the greeting, letter by letter
  if (f >= T.burst) {
    const words = 'Happy New Year';
    c.save();
    c.font = `86px ${FONT}`;
    c.textBaseline = 'alphabetic';
    c.lineJoin = 'round';
    const total = c.measureText(words).width;
    let x = (W - total) / 2;
    [...words].forEach((ch, i) => {
      const p = seg(f, T.burst + 2 + i * 1.6, T.burst + 22 + i * 1.6, out);
      c.globalAlpha = Math.min(1, p * 1.4);
      c.fillStyle = '#fff';
      c.strokeStyle = '#fff';
      c.lineWidth = 2.6;
      c.shadowColor = 'rgba(4,40,84,0.45)';
      c.shadowBlur = 22;
      c.shadowOffsetY = 6;
      const y = 420 + (1 - p) * 44;
      c.fillText(ch, x, y);
      c.shadowColor = 'transparent';
      c.strokeText(ch, x, y);
      x += c.measureText(ch).width;
    });
    c.restore();
  }
};
