import {loadFont} from '@remotion/fonts';
import {Easing, interpolate, staticFile} from 'remotion';
export const W = 1080;
export const H = 1350;
export const FPS = 30;
// "Hollidays" runs at 108 BPM: one bar is 66.65 frames.
export const BAR = 66.65;
export const bar = (n: number) => Math.round(n * BAR);
export const TOTAL = bar(8) + 60;
export const C = {orange: '#F1682B', blue: '#0585C3', light: '#F4F4F6', cream: '#FBF6EC', ink: '#141A28'};
export const SCRIPT = 'Great Vibes';
export const SERIF = 'Playfair Display';
loadFont({family: SCRIPT, url: staticFile('fonts/GreatVibes.woff2'), weight: '400'});
loadFont({family: SERIF, url: staticFile('fonts/Playfair-700.woff2'), weight: '700'});
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const soft = Easing.bezier(0.33, 0, 0.15, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const seg = (f: number, a: number, b: number, e: (n: number) => number = out) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
// 0 to 1 with a small overshoot
export const spring = (d: number, k = 6, w = 0.3) => (d <= 0 ? 0 : 1 - Math.exp(-d / k) * Math.cos(d * w));
