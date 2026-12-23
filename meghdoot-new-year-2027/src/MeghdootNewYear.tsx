import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {LEAD, LeadProvider, LogoPlate, Photo, Road, clamp} from './kit';
import {Breakthrough, EndCard, Growth, HIT_T, LAND, Landmark, Opening, People, Proudest, Stat, States, Swap, ThankYou, Wish} from './scenes';
import {BAR, BEAT, C, HEIGHT, HIT, TOTAL_FRAMES, WIDTH} from './theme';

type Enter = 'none' | 'wipe' | 'hoist';
const SCENES: {bar: number; enter: Enter; el: React.ReactNode}[] = [
  {bar: 0, enter: 'none', el: <Opening />},
  {bar: 2, enter: 'wipe', el: <Breakthrough />},
  {bar: 3, enter: 'hoist', el: <Stat value={292} color={C.orange} hookX={350} label="machines in our fleet" accent={{fleet: C.orange}} pic={<Photo name="yard" h={820} fx={[72, 88]} fy={60} />} />},
  {bar: 4, enter: 'hoist', el: <Stat value={38} prefix="+" color={C.blue} hookX={350} label="new machines joined us in 2026" accent={{new: C.blue}} pic={<Photo name="sany" h={820} fx={[72, 62]} fy={60} />} />},
  {bar: 5, enter: 'hoist', el: <Stat value={26} color={C.orange} hookX={250} label="project sites supported" accent={{sites: C.orange}} pic={<Photo name="green" h={820} fx={[30, 62]} fy={60} />} />},
  {bar: 6, enter: 'hoist', el: <Growth />},
  {bar: 7, enter: 'wipe', el: <States />},
  {bar: 8, enter: 'wipe', el: <Proudest />},
  {bar: 10, enter: 'hoist', el: <Landmark />},
  {bar: 11, enter: 'wipe', el: <People />},
  {bar: 13, enter: 'wipe', el: <ThankYou />},
  {bar: 14.5, enter: 'hoist', el: <Swap />},
  {bar: 18, enter: 'wipe', el: <Wish />},
  {bar: 20, enter: 'wipe', el: <EndCard />},
];
if (14.5 * BAR + HIT_T !== HIT) throw new Error('The 7 must land on the hit');

// wipe: a diagonal sweep with orange and blue edges. hoist: the next page is lifted up from below.
const Enter: React.FC<{type: Enter; children: React.ReactNode}> = ({type, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, LEAD + 4], [0, 1], {...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1)});
  if (type === 'none' || p === 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (type === 'hoist') {
    return (
      <AbsoluteFill style={{transform: `translateY(${(1 - p) * HEIGHT}px)`, boxShadow: '0 -20px 60px rgba(29,36,51,0.35)'}}>
        {children}
        <div style={{position: 'absolute', left: 0, right: 0, top: -14, height: 14, background: `linear-gradient(90deg, ${C.orange}, ${C.blue})`}} />
      </AbsoluteFill>
    );
  }
  const slant = 380;
  const x = -slant - 140 + p * (WIDTH + slant + 140);
  const poly = (o: number) => `polygon(0 0, ${x + slant + o}px 0, ${x + o}px 100%, 0 100%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: C.blue, clipPath: poly(130)}} />
      <AbsoluteFill style={{background: C.orange, clipPath: poly(70)}} />
      <AbsoluteFill style={{clipPath: poly(0)}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{at: number; file: string; volume: number}> = ({at, file, volume}) => (
  <Sequence from={at} durationInFrames={66} name={file}>
    <Audio src={staticFile(`audio/${file}.wav`)} volume={volume} />
  </Sequence>
);

export const MeghdootNewYear: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.light}}>
    {SCENES.map((s, i) => {
      const cut = s.bar * BAR;
      const lead = s.enter === 'none' ? 0 : LEAD;
      const next = SCENES[i + 1];
      const end = next ? next.bar * BAR + 4 : TOTAL_FRAMES;
      return (
        <Sequence key={i} from={cut - lead} durationInFrames={end - cut + lead} name={`Bar ${s.bar}`}>
          <LeadProvider value={lead}>
            <Enter type={s.enter}>{s.el}</Enter>
          </LeadProvider>
        </Sequence>
      );
    })}
    <Sequence durationInFrames={HIT + 20} name="Road"><Road /></Sequence>
    <Sequence durationInFrames={20 * BAR - 8} name="Logo"><LogoPlate /></Sequence>

    <Audio src={staticFile('audio/driving_ambition_edit.mp3')} volume={(f) => interpolate(f, [0, 3, TOTAL_FRAMES - 24, TOTAL_FRAMES - 2], [0, 1, 1, 0], clamp)} />
    {SCENES.slice(1).map((s) => <Sfx key={s.bar} at={s.bar * BAR - 13} file="whoosh" volume={0.2} />)}
    {[3, 4, 5, 6].map((b) => <Sfx key={b} at={b * BAR + LAND} file="clank" volume={0.2} />)}
    {[2, 4].map((b) => <Sfx key={b} at={11 * BAR + b * BEAT} file="clank" volume={0.14} />)}
    <Sfx at={2 * BAR} file="boom" volume={0.35} />
    <Sfx at={14.5 * BAR + 24} file="clank" volume={0.2} />
    <Sfx at={HIT} file="clank" volume={0.24} />
    <Sfx at={HIT} file="boom" volume={0.4} />
  </AbsoluteFill>
);
