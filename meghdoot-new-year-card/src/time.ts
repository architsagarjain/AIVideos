import {bar} from './theme';
// Frames, on a grid of 60 per bar.
export const T = {
  open: 50, opened: 102, grow: 88, grown: 128,
  truck: [112, 196], hook: [182, 232], lift: [238, 326],
  rise: [322, 366], burst: bar(6),
  shrink: [bar(8) - 6, bar(8) + 36], close: [bar(8) + 14, bar(9) + 4],
} as const;
