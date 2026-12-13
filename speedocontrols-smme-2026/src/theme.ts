import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const WIDTH = 1080;
export const HEIGHT = 1350;
export const FPS = 30;
// "Motivating Mornings" runs at 120 BPM: one beat = 15 frames, one bar = 60 frames.
export const BEAT = 15;
export const BAR = 60;
export const TOTAL_FRAMES = 1560;

// Speed-O-Controls colours, sampled from the SMME 2026 poster: maroon + steel on warm white.
// (Slot names are shared with the other projects' components: orange = primary, blue = secondary.)
export const C = {
  orange: '#8B1014',
  orangeDeep: '#5C0507',
  blue: '#4A5462',
  blueDeep: '#2F3640',
  light: '#F5F4F3',
  white: '#FFFFFF',
  ink: '#1E1D1F',
  muted: '#6A6E75',
  hairline: '#E4E1DE',
};

export const brandGradient = `linear-gradient(90deg, ${C.orange} 0%, ${C.blue} 100%)`;

// Brand contact footer (public/footer.png) pinned to the bottom of every frame.
export const FOOTER_H = 93;
// Lowest y that page content should reach, leaving a gap above the footer.
export const SAFE_BOTTOM = 1350 - FOOTER_H - 32;

// Shared page layout for photo sections: header, photo card, caption area.
export const CARD = {x: 40, y: 160, w: 1000, h: 820};
export const CAPTION_TOP = 1040;

export const FONT_DISPLAY = 'Inter Display';
export const FONT_TEXT = 'Inter';

const fonts: [string, string, string][] = [
  [FONT_DISPLAY, 'fonts/InterDisplay-Black.otf', '900'],
  [FONT_DISPLAY, 'fonts/InterDisplay-ExtraBold.otf', '800'],
  [FONT_DISPLAY, 'fonts/InterDisplay-Bold.otf', '700'],
  [FONT_DISPLAY, 'fonts/InterDisplay-SemiBold.otf', '600'],
  [FONT_TEXT, 'fonts/Inter-Medium.otf', '500'],
  [FONT_TEXT, 'fonts/Inter-Regular.otf', '400'],
];

for (const [family, file, weight] of fonts) {
  loadFont({family, url: staticFile(file), weight});
}

export const photo = (n: number) => staticFile(`photos/p${String(n).padStart(2, '0')}.jpg`);
