import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {C, CARD, TOTAL_FRAMES, photo} from './theme';
import {CardCaption, CardShot, EndCard, InfoScene, LogoIntro, PhotoSection, ThankYou, TitleScene, Triptych} from './components/Scenes';
import {Flash, InType, OutType, Shot, ShutterWipe, SwooshWipe} from './components/Transitions';
import {Footer} from './components/Photo';

type Enter = InType | 'swoosh' | 'shutter' | 'flash';
type SectionDef = {
  cut: number;
  enter: Enter;
  T: number;
  el: (lead: number) => React.ReactNode;
  origin?: [number, number];
  // Shot cuts inside the section's photo card (relative to the section cut) — for sound effects.
  innerCuts?: {at: number; T: number}[];
};

const BOOTH: CardShot[] = [
  {at: 0, enter: 'cut', T: 0, pic: {n: photo(12), pan: [40, 60], fy: 58}},
  {at: 60, enter: 'whip', T: 14, pic: {n: photo(8), fx: 50, fy: 62}},
  {at: 120, enter: 'zoom', T: 14, pic: {n: photo(6), fx: 50, fy: 60}},
  {at: 180, enter: 'iris', T: 18, pic: {n: photo(10), fx: 50, fy: 58, zoom: [1.12, 1.03]}},
];
const BOOTH_CAPTIONS: CardCaption[] = [
  {from: 8, to: 116, label: 'Our stall · B-43', text: 'Showcased our crane control solutions', accent: {crane: C.orange}},
  {from: 124, to: 238, label: 'RTMN University Ground, Nagpur', text: 'Presented our range to the industry', accent: {industry: C.blue}},
];

const FLOOR: CardShot[] = [
  {at: 0, enter: 'cut', T: 0, pic: {n: photo(15), pan: [15, 55], fy: 55}},
  {at: 30, enter: 'whip', T: 10, pic: {n: photo(7), fx: 50, fy: 68}},
  {at: 60, enter: 'zoom', T: 10, pic: {n: photo(14), fx: 50, fy: 85}},
  {at: 90, enter: 'slice', T: 10, pic: {n: photo(13), fx: 50, fy: 85}},
];
const FLOOR_CAPTIONS: CardCaption[] = [
  {from: 8, to: 120, label: 'On the floor', text: 'Up close with our product range', accent: {product: C.orange}},
];

const VISITORS: CardShot[] = [
  {at: 0, enter: 'cut', T: 0, pic: {n: photo(16), pan: [35, 60], fy: 55}},
  {at: 60, enter: 'slice', T: 14, pic: {n: photo(17), pan: [60, 40], fy: 55}},
  {at: 120, enter: 'whip', T: 14, pic: {n: photo(18), pan: [35, 55], fy: 55}},
  {at: 180, enter: 'zoom', T: 14, pic: {n: photo(19), pan: [55, 40], fy: 55}},
];
const VISITOR_CAPTIONS: CardCaption[] = [
  {from: 8, to: 232, label: 'Conversations', text: 'Connected with visitors from across the industry', accent: {visitors: C.orange}},
];

const APPRECIATION: CardShot[] = [
  {at: 0, enter: 'cut', T: 0, pic: {n: photo(21), pan: [38, 62], fy: 45}},
  {at: 120, enter: 'push', T: 16, pic: {n: photo(22), fx: 40, fy: 35, zoom: [1.04, 1.16]}},
  {at: 180, enter: 'zoom', T: 14, pic: {n: photo(20), fx: 50, fy: 45}},
];
const APPRECIATION_CAPTIONS: CardCaption[] = [
  {from: 8, to: 232, label: 'Token of appreciation', text: 'Honoured for our participation at IndoMach 2026', accent: {IndoMach: C.orange, '2026': C.orange}},
];

const inner = (shots: CardShot[]) => shots.slice(1).map((s) => ({at: s.at, T: s.T}));

// "Motivating Mornings" (120 BPM, a beat is 15 frames), trimmed so its first beat is frame 0.
// Soft intro until 360, where the full band enters; new 8-bar phrases start at 840 and 1320
// (1080 is the half-way point of the 840 phrase),
// with a riser from ~1255 into 1320, where THANK YOU lands.
const SECTIONS: SectionDef[] = [
  {cut: 0, enter: 'cut', T: 0, el: () => <LogoIntro />},
  {cut: 120, enter: 'swoosh', T: 28, el: () => <TitleScene />},
  {cut: 240, enter: 'slice', T: 16, el: () => <InfoScene />},
  {cut: 360, enter: 'shutter', T: 24, el: () => <PhotoSection shots={BOOTH} captions={BOOTH_CAPTIONS} />, innerCuts: inner(BOOTH)},
  {cut: 600, enter: 'flash', T: 14, el: () => <Triptych />},
  {
    cut: 720,
    enter: 'iris',
    T: 16,
    origin: [CARD.x + CARD.w / 2, CARD.y + 400],
    el: (lead) => <PhotoSection shots={FLOOR} captions={FLOOR_CAPTIONS} lead={lead} />,
    innerCuts: inner(FLOOR),
  },
  {cut: 840, enter: 'swoosh', T: 28, el: (lead) => <PhotoSection shots={VISITORS} captions={VISITOR_CAPTIONS} lead={lead} />, innerCuts: inner(VISITORS)},
  {cut: 1080, enter: 'shutter', T: 24, el: () => <PhotoSection shots={APPRECIATION} captions={APPRECIATION_CAPTIONS} />, innerCuts: inner(APPRECIATION)},
  {cut: 1320, enter: 'flash', T: 14, el: () => <ThankYou />},
  {cut: 1440, enter: 'iris', T: 22, el: () => <EndCard />},
];

const isCover = (e: Enter) => e === 'swoosh' || e === 'shutter';
const leadOf = (s: SectionDef) => (isCover(s.enter) ? 0 : Math.floor(s.T / 2));
const inType = (e: Enter): InType => (e === 'flash' ? 'zoom' : isCover(e) ? 'cut' : e);
const outType = (e: Enter): OutType =>
  e === 'whip' || e === 'zoom' || e === 'push' ? e : e === 'flash' ? 'zoom' : 'none';

const WHOOSH_PEAK = 11; // frames into whoosh.wav where it is loudest
const SHORT_PEAK = 6;
const BOOMS = [14, 360, 600, 1080, 1320, 1440];

export const SpeedOControls: React.FC = () => {
  const whooshes: {f: number; short: boolean}[] = [];
  for (const s of SECTIONS.slice(1)) {
    whooshes.push({f: s.cut, short: false});
    for (const c of s.innerCuts ?? []) whooshes.push({f: s.cut + c.at, short: c.T <= 10});
  }
  return (
    <AbsoluteFill style={{backgroundColor: C.light}}>
      {SECTIONS.map((s, i) => {
        const next = SECTIONS[i + 1];
        const lead = leadOf(s);
        const from = s.cut - lead;
        const end = next ? next.cut + (isCover(next.enter) ? 0 : Math.ceil(next.T / 2)) : TOTAL_FRAMES;
        return (
          <Sequence key={i} from={from} durationInFrames={end - from} name={`Section @${s.cut}`}>
            <Shot
              enter={inType(s.enter)}
              enterT={isCover(s.enter) ? 0 : s.T}
              exit={next ? outType(next.enter) : 'none'}
              exitT={next && !isCover(next.enter) ? next.T : 0}
              origin={s.origin}
            >
              {s.el(lead)}
            </Shot>
          </Sequence>
        );
      })}

      {SECTIONS.filter((s) => isCover(s.enter) || s.enter === 'flash').map((s) => (
        <Sequence key={`ov${s.cut}`} from={s.cut - Math.floor(s.T / 2)} durationInFrames={s.T + 12} name={`${s.enter} @${s.cut}`}>
          {s.enter === 'swoosh' ? <SwooshWipe T={s.T} /> : s.enter === 'shutter' ? <ShutterWipe T={s.T} /> : <Flash T={s.T} />}
        </Sequence>
      ))}

      <Footer />

      <Audio
        src={staticFile('audio/motivating_mornings.mp3')}
        volume={(f) => interpolate(f, [0, 4, TOTAL_FRAMES - 75, TOTAL_FRAMES - 4], [0, 0.7, 0.7, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
      />
      {whooshes.map(({f, short}) => (
        <Sequence key={`sfx${f}`} from={f - (short ? SHORT_PEAK : WHOOSH_PEAK)} durationInFrames={30} name="whoosh">
          <Audio src={staticFile(short ? 'audio/whoosh_short.wav' : 'audio/whoosh.wav')} volume={short ? 0.16 : 0.26} />
        </Sequence>
      ))}
      <Sequence from={4} durationInFrames={30} name="intro whoosh">
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.22} />
      </Sequence>
      {BOOMS.map((f) => (
        <Sequence key={`boom${f}`} from={f} durationInFrames={66} name="boom">
          <Audio src={staticFile('audio/boom.wav')} volume={0.32} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
