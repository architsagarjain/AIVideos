import {bar} from './theme';
// Every moment of the film, in frames.
export const T = {
  open: 56, opened: 106, grow: 90, grown: bar(2) + 6,
  crane: [bar(2) - 22, bar(3)], spider: [bar(2) + 2, bar(3) + 8], truck: [bar(2) - 2, bar(3) + 46], boom: [bar(3) - 14, bar(4) + 8],
  hook: [bar(3) + 28, bar(4) - 6], lift: [bar(4) + 2, bar(6) - 14], burst: bar(6), tilt: [bar(7) + 12, bar(8) - 12], wish: bar(8) - 26,
} as const;
