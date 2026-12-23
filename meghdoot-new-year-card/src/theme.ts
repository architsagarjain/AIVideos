import {loadFont} from '@remotion/fonts';
import {Easing, interpolate, staticFile} from 'remotion';
export const W = 1080;
export const H = 1350;
export const FPS = 30;
// "Ramp It Up" runs at 120 BPM: one bar is exactly 60 frames, and its drop lands on bar 6.
export const bar = (n: number) => Math.round(n * 60);
export const TOTAL = 630;
export const C = {orange: '#F1682B', blue: '#0585C3', light: '#F4F4F6', ink: '#1D2433', grey: '#5B5E66'};
// Michroma has the same wide, squared letters as the Meghdoot wordmark
export const FONT = 'Michroma';
loadFont({family: FONT, url: staticFile('fonts/Michroma.woff2'), weight: '400'});
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const soft = Easing.bezier(0.45, 0, 0.15, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const lin = (n: number) => n;
export const seg = (f: number, a: number, b: number, e: (n: number) => number = out) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
