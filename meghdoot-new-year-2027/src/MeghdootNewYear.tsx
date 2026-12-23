import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {DeepPhoto, type View} from './DeepPhoto';
import {Three, studioBackground} from './Three';
import {HIT, breakthrough, endStage, finale, finaleBlur, numbers, numbersBlur, opening, people} from './stages';
import {BAR, BEAT, C, COND, TEXT, TOTAL_FRAMES} from './theme';
import {At, Line, Logo, clamp, inn, io, mix, out, seg} from './ui';

const Studio: React.FC<{children?: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: studioBackground}}>{children}</AbsoluteFill>;
const lerp = (a: View, b: View, p: number): View => ({x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), h: mix(a.h, b.h, p), ox: mix(a.ox ?? 0, b.ox ?? 0, p), oy: mix(a.oy ?? 0, b.oy ?? 0, p)});

const Opening: React.FC = () => (
  <Studio>
    <Three build={opening} cuts={[]} />
    <At y={1160}><Line text="What a year." at={98} size={92} /></At>
  </Studio>
);

const lightBase = (h: number) => <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: `linear-gradient(to top, ${C.light} 0%, ${C.light} 46%, rgba(244,244,246,0) 100%)`}} />;

// One beat, one detail, one word.
const Cut: React.FC<{photo: string; a: View; b: View; word: string; beats?: number; base?: number}> = ({photo, a, b, word, beats = 1, base}) => {
  const f = useCurrentFrame();
  const p = f / (BEAT * beats);
  return (
    <AbsoluteFill>
      <DeepPhoto name={photo} view={lerp(a, b, beats > 1 ? io(p) : 1 - Math.pow(1 - p, 2))} />
      {base && lightBase(base)}
      {f < BEAT && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: base ? undefined : 'rgba(16,22,36,0.16)'}}>
          <div style={{fontFamily: COND, fontWeight: 900, fontSize: word.length > 3 ? 440 : 560, lineHeight: 0.8, letterSpacing: '-0.02em', color: C.white, textShadow: '0 20px 70px rgba(10,14,24,0.45)', transform: `scale(${mix(1.05, 1, out(Math.min(1, f / 9)))}, ${1.25 * mix(1.05, 1, out(Math.min(1, f / 9)))})`}}>{word}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
const Details: React.FC = () => (
  <>
    <Sequence durationInFrames={BEAT}><Cut photo="eicher" a={{x: 0.49, y: 0.48, h: 0.94, ox: -0.012}} b={{x: 0.488, y: 0.46, h: 0.88, ox: 0.012}} word="IN" /></Sequence>
    <Sequence from={BEAT} durationInFrames={BEAT}><Cut photo="drone" a={{x: 0.5, y: 0.4925, h: 0.985, ox: -0.004}} b={{x: 0.5, y: 0.4925, h: 0.97, ox: 0.004}} word="ONE" base={190} /></Sequence>
    <Sequence from={2 * BEAT} durationInFrames={2 * BEAT}><Cut photo="crew" a={{x: 0.5, y: 0.55, h: 0.86}} b={{x: 0.52, y: 0.55, h: 0.36}} word="WORD" beats={2} /></Sequence>
  </>
);

const Breakthrough: React.FC = () => (
  <Studio>
    <Three build={breakthrough} cuts={['spider']} samples={(t) => (t < 5 || (t > 16 && t < 25) || (t > 38 && t < 52) ? 8 : 1)} />
  </Studio>
);

const STATES = ['Maharashtra', 'Gujarat', 'Karnataka', 'Tamil Nadu', 'Andhra Pradesh', 'Chhattisgarh', 'Madhya Pradesh', 'Jharkhand', 'Odisha'];
const Numbers: React.FC = () => {
  const f = useCurrentFrame();
  const cap = ['machines in our fleet', 'new machines this year', 'project sites supported', 'growth over 2025'];
  const s = f - 4 * BAR;
  return (
    <Studio>
      <Three build={numbers} cuts={['jlg', 'sany', 'green', 'eicher', 'tata', 'truck']} samples={numbersBlur} />
      {cap.map((c, i) => (
        <Sequence key={c} from={i * BAR} durationInFrames={BAR} layout="none"><At y={1200}><Line text={c} at={8} until={BAR - 5} size={76} /></At></Sequence>
      ))}
      {s > 0 && (
        <div style={{position: 'absolute', left: 60, top: 96}}>
          {STATES.map((n, i) => {
            const p = seg(s, 6 + i * 3, 22 + i * 3);
            return <div key={n} style={{fontFamily: TEXT, fontWeight: 600, fontSize: 60, lineHeight: 1.18, letterSpacing: '-0.03em', color: C.ink, opacity: p, transform: `translateX(${(1 - p) * -70}px)`}}>{n}</div>;
          })}
        </div>
      )}
      <Sequence from={4 * BAR} layout="none"><At y={1212}><Line text="9 states. On the move." at={14} size={76} accent="9 states." /></At></Sequence>
    </Studio>
  );
};

const Airport: React.FC = () => {
  const f = useCurrentFrame();
  const r = seg(f, 20, 64, io);
  return (
    <Studio>
      <DeepPhoto name="airport" view={lerp({x: 0.5, y: 0.5, h: 0.93, ox: -0.02, oy: 0.008}, {x: 0.5, y: 0.5, h: 0.9, ox: 0.02, oy: -0.008}, f / 160)} fadeTop={0.26} focus={0.55} reveal={r >= 1 ? 1 : r} revealAt={[0.42, 0.85]} />
      <div style={{position: 'absolute', left: 490, top: 470, width: 700, height: 520, background: 'radial-gradient(closest-side, rgba(12,18,30,0.5), rgba(12,18,30,0))', opacity: seg(f, 58, 80)}} />
      <At y={560} x={590} r={30}>
        <Line text="Our proudest moment." at={62} size={48} weight={500} color={C.white} align="left" shadow />
        <div style={{height: 18}} />
        <Line text="Hired again at Navi Mumbai Airport." at={74} size={82} color={C.white} align="left" shadow />
      </At>
      <div style={{opacity: seg(f, 40, 60)}}><Logo /></div>
    </Studio>
  );
};

const Jamnagar: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <DeepPhoto name="jamnagar" view={lerp({x: 0.5, y: 0.52, h: 0.92, oy: 0.025}, {x: 0.47, y: 0.55, h: 0.8, oy: -0.025}, f / BAR)} />
      {lightBase(600)}
      <At y={1052} x={20} r={20}>
        <Line text="Reliance New Energy Project" at={2} size={74} />
        <Line text="Jamnagar" at={12} size={150} accent="Jamnagar" />
      </At>
      <Logo white />
    </AbsoluteFill>
  );
};

const People: React.FC = () => (
  <Studio>
    <Three build={people} cuts={['crew']} />
    {[['Raju Sahu', '22 years with the Meghdoot family'], ['L. Shete', '46 years with the Meghdoot family']].map(([n, s], i) => (
      <Sequence key={n} from={i * BAR} durationInFrames={BAR} layout="none">
        <At y={92}>
          <Line text={n} at={i ? 8 : 4} until={i ? undefined : BAR - 6} size={116} />
          <div style={{height: 4}} />
          <Line text={s} at={i ? 16 : 12} until={i ? undefined : BAR - 6} size={44} weight={500} color={C.muted} />
        </At>
      </Sequence>
    ))}
  </Studio>
);

const Thanks: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <DeepPhoto name="cheer" view={lerp({x: 0.56, y: 0.53, h: 0.94, ox: -0.02, oy: 0.03}, {x: 0.54, y: 0.56, h: 0.8, ox: 0.02, oy: -0.03}, f / BAR)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 720, background: `linear-gradient(to bottom, ${C.light} 0%, ${C.light} 56%, rgba(244,244,246,0) 100%)`}} />
      <At y={130}>
        <Line text="Thank you" at={0} size={200} accent="Thank you" />
        <Line text="to every customer, for your trust." at={10} size={62} />
      </At>
    </AbsoluteFill>
  );
};

const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const k = f - HIT;
  return (
    <Studio>
      <Three build={finale} cuts={['sany', 'spider', 'team']} samples={finaleBlur} />
      <At y={1140}><Line text="One last lift." at={2} until={HIT - 2} size={104} /></At>
      <Sequence from={HIT} layout="none">
        <At y={110} x={20} r={20}><Line text="Happy New Year" at={9} until={BAR} size={128} /></At>
        <At y={72} x={90} r={90}><Sequence from={BAR} layout="none"><Line text="Have an exceptional year ahead." at={0} size={92} accent="exceptional" /></Sequence></At>
      </Sequence>
      <AbsoluteFill style={{background: C.white, opacity: k < 0 ? 0 : 0.8 * Math.exp(-k / 3)}} />
    </Studio>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = seg(f, 0, 26);
  return (
    <Studio>
      <Three build={endStage} cuts={['jlg']} />
      <Img src={staticFile('logo.png')} style={{position: 'absolute', left: 110, top: 112, width: 860, opacity: p, transform: `scale(${mix(0.94, 1, p)})`}} />
      <At y={352}><Line text="We’re ready for more." at={22} size={80} accent="more." /></At>
    </Studio>
  );
};

const SCENES: [number, number, React.ReactNode, boolean][] = [
  // start bar, bars, scene, show the small colour logo
  [0, 2, <Opening />, false],
  [2, 1, <Details />, false],
  [3, 2, <Breakthrough />, false],
  [5, 5, <Numbers />, false],
  [10, 2, <Airport />, false],
  [12, 1, <Jamnagar />, false],
  [13, 2, <People />, false],
  [15, 1, <Thanks />, false],
  [16, 3, <Finale />, false],
  [19, 2, <End />, false],
];

const Sfx: React.FC<{at: number; file: string; v: number; len?: number}> = ({at, file, v, len = 120}) => (
  <Sequence from={Math.round(at)} durationInFrames={Math.min(len, TOTAL_FRAMES - Math.round(at))} name={file} layout="none"><Audio src={staticFile(`audio/${file}.wav`)} volume={v * 0.6} /></Sequence>
);

export const MeghdootNewYear: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.light}}>
    {SCENES.map(([bar, len, el, logo], i) => (
      <Sequence key={i} from={bar * BAR} durationInFrames={Math.min(len * BAR, TOTAL_FRAMES - bar * BAR)}>
        {el}
        {logo && <Logo />}
      </Sequence>
    ))}
    <Audio startFrom={1} src={staticFile('audio/the_journey_edit.mp3')} volume={(f) => interpolate(f, [0, 2, 17 * BAR - 2, 17 * BAR, TOTAL_FRAMES - 30, TOTAL_FRAMES - 1], [0, 0.52, 0.52, 0.6, 0.6, 0], clamp)} />
    <Sfx at={62} file="whoosh" v={0.4} />
    {[0, 1, 2].map((b) => <Sfx key={b} at={2 * BAR + b * BEAT} file="thump" v={0.5} />)}
    <Sfx at={3 * BAR - 26} file="suck" v={0.5} len={26} />
    <Sfx at={3 * BAR + 1} file="impact" v={0.75} />
    <Sfx at={3 * BAR + 21} file="impact" v={0.55} />
    <Sfx at={3 * BAR + 36} file="whoosh" v={0.45} />
    <Sfx at={3 * BAR + 45} file="steel" v={0.45} />
    <Sfx at={5 * BAR} file="impact" v={0.5} />
    {[6, 7, 8, 9].map((b) => <Sfx key={b} at={b * BAR - 8} file="whip" v={0.45} />)}
    {[6, 7, 8, 9].map((b) => <Sfx key={b} at={b * BAR + 2} file="thump" v={0.5} />)}
    <Sfx at={10 * BAR + 24} file="whoosh" v={0.45} />
    <Sfx at={12 * BAR} file="impact" v={0.4} />
    <Sfx at={13 * BAR} file="thump" v={0.5} />
    <Sfx at={14 * BAR - 8} file="whoosh" v={0.35} />
    <Sfx at={15 * BAR} file="impact" v={0.35} />
    <Sfx at={16 * BAR + 2} file="steel" v={0.3} />
    <Sfx at={16 * BAR} file="riser" v={0.5} len={BAR} />
    <Sfx at={17 * BAR} file="impact" v={0.9} />
    <Sfx at={17 * BAR} file="steel" v={0.5} />
    <Sfx at={19 * BAR} file="thump" v={0.45} />
  </AbsoluteFill>
);
