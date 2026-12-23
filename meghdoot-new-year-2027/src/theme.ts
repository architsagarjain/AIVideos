import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const WIDTH = 1080;
export const HEIGHT = 1350;
export const FPS = 30;
// "Driving Ambition" is exactly 100 BPM: a beat is 18 frames, a bar 72.
export const BEAT = 18;
export const BAR = 72;
export const TOTAL_FRAMES = BAR * 22;
// The track's big lift: the 7 of 2027 is set down on this frame.
export const HIT = BAR * 16;

export const C = {
  orange: '#F1682B',
  blue: '#0585C3',
  light: '#F4F4F6',
  white: '#FFFFFF',
  ink: '#1D2433',
  muted: '#5E6573',
  hairline: '#DDE0E7',
};
export const gradient = `linear-gradient(100deg, ${C.orange}, ${C.blue})`;

// Road strip along the bottom; page content stays above it.
export const ROAD_Y = 1258;

export const DISPLAY = 'Inter Display';
export const TEXT = 'Inter';
const fonts: [string, string, string][] = [
  [DISPLAY, 'InterDisplay-Black.otf', '900'],
  [DISPLAY, 'InterDisplay-ExtraBold.otf', '800'],
  [DISPLAY, 'InterDisplay-Bold.otf', '700'],
  [DISPLAY, 'InterDisplay-SemiBold.otf', '600'],
  [TEXT, 'Inter-Medium.otf', '500'],
];
for (const [family, file, weight] of fonts) loadFont({family, url: staticFile(`fonts/${file}`), weight});

export const photo = (name: string) => staticFile(`photos/${name}.jpg`);
