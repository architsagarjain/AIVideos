import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const WIDTH = 1080;
export const HEIGHT = 1350;
export const FPS = 30;
// "The Journey" is exactly 90 BPM: a beat is 20 frames, a bar 80.
export const BEAT = 20;
export const BAR = 80;
export const TOTAL_FRAMES = BAR * 20 + 126;

export const C = {orange: '#F1682B', blue: '#0585C3', light: '#F4F4F6', white: '#FFFFFF', ink: '#141A28', muted: '#5B6474'};

export const COND = 'Archivo Cond';
export const TEXT = 'Archivo';
for (const [family, file, weight] of [[COND, 'Archivo-CondBlack.ttf', '900'], [TEXT, 'Archivo-Semi.ttf', '600'], [TEXT, 'Archivo-Medium.ttf', '500']])
  loadFont({family, url: staticFile(`fonts/${file}`), weight});
