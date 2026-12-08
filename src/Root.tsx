import {Composition} from 'remotion';
import {CovidShort} from './CovidShort';

export const RemotionRoot = () => (
  <Composition id="CovidShort" component={CovidShort} durationInFrames={900}
    fps={30} width={1080} height={1920} />
);
