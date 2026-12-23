import {Composition} from 'remotion';
import {MeghdootNewYear} from './MeghdootNewYear';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition id="MeghdootNewYear" component={MeghdootNewYear} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
);
