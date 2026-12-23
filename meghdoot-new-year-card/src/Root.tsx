import {Composition} from 'remotion';
import {Card} from './Card';
import {FPS, H, TOTAL, W} from './theme';
export const Root: React.FC = () => <Composition id="NewYearCard" component={Card} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />;
