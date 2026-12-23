import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {DeepPhoto, type View} from './DeepPhoto';
import {Three, studioBackground} from './Three';
import {Dawn} from './Dawn';
import {Plate} from './Plate';
import {STATES, ZOOM, jamnagar, labelPos, mapCamera, popAt, popEase} from './india';
import {GAP, breakthrough, endStage, finale, finaleBlur, newYear, numbers, numbersBlur, opening, people} from './stages';
import {BAR, BEAT, C, COND, HEIGHT, TEXT, TOTAL_FRAMES, WIDTH} from './theme';
import {At, Line, Logo, clamp, inOut, inn, io, mix, out, seg} from './ui';

const Studio: React.FC<{children?: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: studioBackground}}>{children}</AbsoluteFill>;
const lerp = (a: View, b: View, p: number): View => ({x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), h: mix(a.h, b.h, p), ox: mix(a.ox ?? 0, b.ox ?? 0, p), oy: mix(a.oy ?? 0, b.oy ?? 0, p)});

const Opening: React.FC = () => {
  const f = useCurrentFrame();
  const p = seg(f, 60, 114, inOut);
  return (
    <AbsoluteFill>
      <Plate name="mist" scale={mix(1.7, 1.12, p) - f * 0.0004} blur={mix(16, 0, p)} x={mix(120 - f, 0, p)} />
      <Three build={opening} cuts={[]} />
      {/* the same mist again, in front: the year stands in the clouds */}
      <Plate name="mist" scale={1.12 - f * 0.0004} opacity={p} from={69} to={86} />
      <At y={1150}><Line text="What a Year." at={98} size={104} /></At>
    </AbsoluteFill>
  );
};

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

const Breakthrough: React.FC = () => {
  const f = useCurrentFrame();
  const kick = [2, 22, 44].reduce((a, h) => a + (f >= h ? Math.exp(-(f - h) / 5) : 0), 0);
  return (
    <AbsoluteFill>
      <Plate name="wall" scale={1.3 + 0.05 * kick + f * 0.0006} x={mix(8, -14, f / 160)} y={kick * 6} />
      <Three build={breakthrough} cuts={['spider']} samples={(t) => (t < 5 || (t > 16 && t < 25) || (t > 38 && t < 52) ? 8 : 1)} />
      <AbsoluteFill style={{background: '#FFF3E6', opacity: f < 2 ? 0 : 0.55 * Math.exp(-(f - 2) / 4)}} />
    </AbsoluteFill>
  );
};

// The nine states: name tags follow the 3D map, a counter follows the pops.
const MapWords: React.FC = () => {
  const u = useCurrentFrame() - 4 * BAR;
  if (u < 0) return null;
  const x = 4 * GAP;
  const cam = new THREE.PerspectiveCamera(30, WIDTH / HEIGHT, 0.1, 100);
  const m = mapCamera(u, x);
  cam.position.copy(m.pos);
  cam.lookAt(m.look);
  cam.updateMatrixWorld();
  const px = (v: THREE.Vector3) => {
    const q = v.clone().project(cam);
    return [(q.x * 0.5 + 0.5) * WIDTH, (0.5 - q.y * 0.5) * HEIGHT];
  };
  const n = STATES.filter((_, i) => u >= popAt(i)).length;
  const gone = seg(u, ZOOM - 12, ZOOM - 2, inn);
  const [jx, jy] = px(jamnagar(x));
  // the photo springs out of the pin with a small overshoot
  const cd = u - ZOOM - 22;
  const card = cd < 0 ? 0 : 1 - Math.exp(-cd / 4) * Math.cos(cd * 0.32);
  const ring = (u - ZOOM - 20) / 26;
  return (
    <>
      {gone < 1 && STATES.map((name, i) => {
        const p = popEase(u, i);
        const [lx, ly] = px(labelPos(i, x));
        return p > 0 && (
          <div key={name} style={{position: 'absolute', left: lx, top: ly, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * p})`, opacity: p * (1 - gone), background: C.white, color: C.ink, fontFamily: TEXT, fontWeight: 600, fontSize: 32, letterSpacing: '-0.02em', padding: '7px 16px 9px', borderRadius: 30, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(20,26,40,0.24)'}}>{name}</div>
        );
      })}
      {n > 0 && gone < 1 && (
        <At y={1118}>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, opacity: 1 - gone}}>
            <span style={{fontFamily: COND, fontWeight: 900, fontSize: 210, lineHeight: 0.9, color: C.orange}}>{n}</span>
            <span style={{fontFamily: TEXT, fontWeight: 600, fontSize: 76, lineHeight: 1, letterSpacing: '-0.03em', color: C.ink}}>{n === 1 ? 'State' : 'States'}<br />Across India</span>
          </div>
        </At>
      )}
      {u > ZOOM && (
        <>
          <div style={{opacity: seg(u, ZOOM, ZOOM + 24)}}>{lightBase(620)}</div>
          {ring > 0 && ring < 1 && <div style={{position: 'absolute', left: jx, top: jy, width: 420 * out(ring), height: 420 * out(ring), transform: 'translate(-50%, -50%)', borderRadius: '50%', border: `6px solid ${C.white}`, opacity: 1 - ring}} />}
          {card > 0 && (
            <div style={{position: 'absolute', left: jx - 450, top: jy - 196 - 600, width: 900, height: 600, transformOrigin: '50% 105%', transform: `scale(${card})`, opacity: Math.min(1, card * 2)}}>
              <div style={{position: 'absolute', left: 426, top: 566, width: 48, height: 48, background: C.white, transform: 'rotate(45deg)', boxShadow: '0 18px 40px rgba(20,26,40,0.28)'}} />
              <div style={{position: 'absolute', inset: 0, background: C.white, borderRadius: 34, boxShadow: '0 24px 60px rgba(20,26,40,0.32)'}} />
              <div style={{position: 'absolute', inset: 13, borderRadius: 23, overflow: 'hidden'}}>
                <Img src={staticFile('bg/landmark.webp')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + (u - ZOOM) * 0.0006})`}} />
              </div>
            </div>
          )}
          <At y={985} x={20} r={20}>
            <Line text="Landmark Project" at={4 * BAR + ZOOM + 14} size={46} weight={600} color={C.muted} />
            <div style={{height: 6}} />
            <Line text="Reliance New Energy Project" at={4 * BAR + ZOOM + 20} size={74} />
            <Line text="Jamnagar" at={4 * BAR + ZOOM + 29} size={150} accent="Jamnagar" />
          </At>
        </>
      )}
    </>
  );
};

const Numbers: React.FC = () => (
  <Studio>
    <Three build={numbers} cuts={['jlg', 'sany', 'green', 'eicher', 'tata']} samples={numbersBlur} hall />
    {['Machines in Our Fleet', 'New Machines This Year', 'Project Sites Supported', 'Growth Over 2025'].map((c, i) => (
      <Sequence key={c} from={i * BAR} durationInFrames={BAR} layout="none"><At y={1200} x={20} r={20}><Line text={c} at={8} until={BAR - 5} size={76} /></At></Sequence>
    ))}
    <MapWords />
  </Studio>
);

const Airport: React.FC = () => {
  const f = useCurrentFrame();
  const r = seg(f, 20, 64, io);
  return (
    <Studio>
      <DeepPhoto name="airport" view={lerp({x: 0.5, y: 0.5, h: 0.93, ox: -0.02, oy: 0.008}, {x: 0.5, y: 0.5, h: 0.9, ox: 0.02, oy: -0.008}, f / 160)} fadeTop={0.26} focus={0.55} reveal={r >= 1 ? 1 : r} revealAt={[0.42, 0.85]} />
      <div style={{position: 'absolute', left: 490, top: 470, width: 700, height: 520, background: 'radial-gradient(closest-side, rgba(12,18,30,0.5), rgba(12,18,30,0))', opacity: seg(f, 58, 80)}} />
      <At y={560} x={590} r={30}>
        <Line text="Our Proudest Moment" at={62} size={48} weight={500} color={C.white} align="left" shadow />
        <div style={{height: 18}} />
        <Line text="Hired Again at Navi Mumbai Airport" at={74} size={82} color={C.white} align="left" shadow />
      </At>
      <div style={{opacity: seg(f, 40, 60)}}><Logo /></div>
    </Studio>
  );
};

const Drift: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  return <Plate name="sky" scale={1.14} x={mix(30, -30, f / len)} y={mix(14, -14, f / len)} />;
};
const People: React.FC = () => (
  <Studio>
    <Drift len={2 * BAR} />
    <Three build={people} cuts={['crew']} />
    {[['Raju Sahu', '22 Years with the Meghdoot Family'], ['L. Shete', '46 Years with the Meghdoot Family']].map(([n, s], i) => (
      <Sequence key={n} from={i * BAR} durationInFrames={BAR} layout="none">
        <At y={92}>
          <Line text={n} at={i ? 8 : 4} until={i ? undefined : BAR - 6} size={116} />
          <div style={{height: 4}} />
          <Line text={s} at={i ? 16 : 12} until={i ? undefined : BAR - 6} size={46} weight={600} color={C.ink} />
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
        <Line text="Thank You" at={0} size={200} accent="Thank You" />
        <Line text="To Every Customer, for Your Trust" at={10} size={62} />
      </At>
    </AbsoluteFill>
  );
};

const Finale: React.FC = () => (
  <Studio>
    <Drift len={BAR} />
    <Three build={finale} cuts={[]} samples={finaleBlur} />
    <Plate name="mist" scale={1.12} from={72} to={88} />
    <At y={1140}><Line text="One Last Lift." at={2} until={BAR - 2} size={104} /></At>
  </Studio>
);

const NewYear: React.FC = () => {
  const f = useCurrentFrame();
  const p = seg(f, 4, 26);
  return (
    <AbsoluteFill>
      <Dawn />
      <div style={{position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: COND, fontWeight: 900, fontSize: 148, lineHeight: 1, letterSpacing: '0.005em', color: C.ink, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * -50}px)`}}>HAPPY NEW YEAR</div>
      <Three build={newYear} cuts={['team']} samples={(t) => (t < 14 ? 6 : 1)} />
      <At y={782} x={20} r={20}><Line text="Have an Exceptional Year Ahead" at={BAR / 2} size={64} accent="Exceptional" hot={C.blue} /></At>
      <AbsoluteFill style={{background: C.white, opacity: 0.9 * Math.exp(-f / 3)}} />
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = seg(f, 0, 26);
  return (
    <Studio>
      <Plate name="yard" scale={1.1 - f * 0.0004} />
      <Three build={endStage} cuts={['jlg']} />
      <Img src={staticFile('logo.png')} style={{position: 'absolute', left: 110, top: 112, width: 860, opacity: p, transform: `scale(${mix(0.94, 1, p)})`}} />
      <At y={352}><Line text="We’re Ready for More." at={22} size={80} accent="More." /></At>
    </Studio>
  );
};

const SCENES: [number, number, React.ReactNode, boolean][] = [
  // start bar, bars, scene, show the small colour logo
  [0, 2, <Opening />, false],
  [2, 1, <Details />, false],
  [3, 2, <Breakthrough />, false],
  [5, 7, <Numbers />, false],
  [12, 2, <Airport />, false],
  [14, 2, <People />, false],
  [16, 1, <Thanks />, false],
  [17, 1, <Finale />, false],
  [18, 2, <NewYear />, false],
  [20, 2, <End />, false],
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
    <Audio startFrom={1} src={staticFile('audio/the_journey_edit.mp3')} volume={(f) => interpolate(f, [0, 2, 18 * BAR - 2, 18 * BAR, TOTAL_FRAMES - 30, TOTAL_FRAMES - 1], [0, 0.73, 0.73, 0.85, 0.85, 0], clamp)} />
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
    {STATES.map((n, i) => <Sfx key={n} at={9 * BAR + popAt(i)} file="thump" v={0.32} len={40} />)}
    <Sfx at={11 * BAR - 28} file="whoosh" v={0.45} />
    <Sfx at={11 * BAR} file="impact" v={0.4} />
    <Sfx at={11 * BAR + 2} file="whoosh" v={0.3} />
    <Sfx at={12 * BAR + 24} file="whoosh" v={0.45} />
    <Sfx at={14 * BAR} file="thump" v={0.5} />
    <Sfx at={15 * BAR - 8} file="whoosh" v={0.35} />
    <Sfx at={16 * BAR} file="impact" v={0.35} />
    <Sfx at={17 * BAR + 2} file="steel" v={0.3} />
    <Sfx at={17 * BAR} file="riser" v={0.5} len={BAR} />
    <Sfx at={18 * BAR} file="impact" v={0.9} />
    <Sfx at={18 * BAR} file="steel" v={0.5} />
    <Sfx at={20 * BAR} file="thump" v={0.45} />
  </AbsoluteFill>
);
