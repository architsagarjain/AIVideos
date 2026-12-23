import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Art, drawSky, drawYard, petals} from './scene';
import {bar, C, H, inOut, mix, out, SCRIPT, seg, SERIF, spring, W} from './theme';
import {T} from './time';

const FILES: Record<keyof Art, string> = {sky: 'art/sky.webp', yard: 'art/yard.webp', crane: 'art/crane.webp', spider: 'art/spider.webp', truck: 'art/truck.webp', num: 'art/num.webp', boom: 'art/boom.webp', logo: 'logo.png'};
const useArt = () => {
  const [art, set] = useState<Art | null>(null);
  const [h] = useState(() => delayRender('artwork'));
  useEffect(() => {
    Promise.all(Object.entries(FILES).map(async ([k, f]) => {
      const im = new Image();
      im.src = staticFile(f);
      await im.decode();
      return [k, im] as const;
    })).then((e) => {
      set(Object.fromEntries(e) as Art);
      continueRender(h);
    });
  }, [h]);
  return art;
};

// The hands photo is 1024 wide; the green card in it sits at 161,482 and is 694 x 446.
const K = W / 1024;
const HY = -96;
const CARD = {x: 161 * K, y: 482 * K + HY, w: 694 * K, h: 446 * K};

const Foil: React.FC<{children: React.ReactNode; style?: React.CSSProperties; shift: number}> = ({children, style, shift}) => (
  <div style={{backgroundImage: `linear-gradient(105deg, #C9481A 0%, #F1682B 22%, #FFC9A0 ${36 + shift * 10}%, #F1682B 52%, #D4521C 74%, #FFB483 100%)`, backgroundSize: '220% 100%', backgroundPosition: `${100 - shift * 100}% 0`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', ...style}}>{children}</div>
);

const PAPER = `radial-gradient(120% 140% at 30% 10%, #FFFEFA 0%, ${C.cream} 55%, #EFE7D8 100%)`;

export const Face: React.FC<{shift: number; big?: boolean}> = ({shift, big}) => (
  <div style={{position: 'absolute', inset: 0, background: PAPER}}>
    <div style={{position: 'absolute', inset: 16, border: `2.5px solid ${C.orange}`, opacity: 0.85}} />
    <div style={{position: 'absolute', inset: 23, border: `1px solid ${C.orange}`, opacity: 0.6}} />
    {big ? (
      <Img src={staticFile('logo.png')} style={{position: 'absolute', left: '9%', width: '82%', top: '50%', transform: 'translateY(-50%)'}} />
    ) : (
      <>
        <Foil shift={shift} style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: SCRIPT, fontSize: 88, lineHeight: '150px'}}>Happy New Year</Foil>
        <Foil shift={shift} style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 92, lineHeight: '120px', letterSpacing: '0.1em', paddingLeft: '0.1em'}}>2027</Foil>
        <Img src={staticFile('logo.png')} style={{position: 'absolute', left: '50%', bottom: 48, width: 292, transform: 'translateX(-50%)'}} />
      </>
    )}
  </div>
);

const Wall: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: C.blue, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: -120, transform: `scale(${1 + f * 0.0004})`}}>
      {Array.from({length: 12}, (_, r) => Array.from({length: 8}, (_, c) => (
        <Img key={`${r}-${c}`} src={staticFile('emblem.png')} style={{position: 'absolute', left: c * 178 + (r % 2 ? 89 : 0) - 20, top: r * 142, width: 74, filter: 'brightness(0) invert(1)', opacity: 0.2}} />
      )))}
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(90% 70% at 50% 36%, rgba(255,255,255,0.26), rgba(255,255,255,0) 60%), linear-gradient(180deg, rgba(0,40,80,0) 55%, rgba(0,40,80,0.28))'}} />
  </AbsoluteFill>
);

const Opening: React.FC<{art: Art}> = ({art}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const g = seg(f, T.grow, T.grown, inOut);
  const bob = Math.sin(f * 0.07) * 4 * (1 - g);
  const rise = (1 - seg(f, -8, 26)) * 260;
  const r = {x: mix(CARD.x, 0, g), y: mix(CARD.y + bob, 0, g), w: mix(CARD.w, W, g), h: mix(CARD.h, H, g)};
  const s = mix(0.69, 1, g);
  const P = {x: W / 2, y: mix(742, H / 2, g)};
  const theta = seg(f, T.open, T.opened, inOut) * 172 + 4 * seg(f, 18, T.open);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    if (theta < 2) return;
    const place = () => {
      c.translate(r.x + r.w / 2, r.y + r.h / 2);
      c.scale(s, s);
      c.translate(-P.x, -P.y);
    };
    c.save();
    c.beginPath();
    c.rect(r.x, r.y, r.w, r.h);
    c.clip();
    place();
    drawSky(c, art, f);
    c.restore();
    // rooftops and tree rise out of the page like a pop-up card
    const pop = seg(f, T.open + 26, T.opened + 4);
    c.save();
    c.beginPath();
    c.rect(r.x, r.y - 400 * pop, r.w, r.h + 400 * pop);
    c.clip();
    place();
    drawYard(c, art, f);
    c.restore();
    // paper edge
    c.globalAlpha = 1 - g;
    c.strokeStyle = '#FFFDF6';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(r.x + 1, r.y);
    c.lineTo(r.x + 1, r.y + r.h - 1);
    c.lineTo(r.x + r.w - 1, r.y + r.h - 1);
    c.lineTo(r.x + r.w - 1, r.y);
    c.stroke();
    c.globalAlpha = 1;
  });
  const hand = (side: 'l' | 'r') => (
    <Img src={staticFile(`art/hand-${side}.webp`)} style={{position: 'absolute', left: 0, top: HY + bob, width: W, transform: `translate(${(side === 'l' ? -1 : 1) * g * 620}px, ${g * 420}px) scale(${1 + g * 0.35})`, transformOrigin: side === 'l' ? '10% 60%' : '90% 60%', filter: 'drop-shadow(0 10px 16px rgba(0,24,50,0.30))'}} />
  );
  const back = theta > 90;
  const cover = (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: CARD.w, height: r.h, perspective: 2400, perspectiveOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 50%', transform: `rotateY(${-theta}deg)`, transformStyle: 'preserve-3d'}}>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.25)'}}>
          <Face shift={seg(f, 0, 70, (n) => n)} />
          <div style={{position: 'absolute', inset: 0, background: `rgba(30,20,20,${Math.min(0.35, theta / 260)})`}} />
        </div>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: PAPER}}>
          <div style={{position: 'absolute', inset: 0, background: `rgba(30,20,20,${0.3 * (1 - seg(theta, 90, 170, (n) => n))})`}} />
        </div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Wall f={f} />
      <AbsoluteFill style={{transform: `translateY(${rise}px)`}}>
        <div style={{position: 'absolute', left: r.x + 14, top: r.y + 26, width: r.w - 28, height: r.h - 20, boxShadow: `0 34px 70px rgba(0,24,50,${0.5 * (1 - g)})`}} />
        <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
        {!back && cover}
        {hand('r')}
        {hand('l')}
        {back && g < 0.98 && cover}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Yard: React.FC<{art: Art}> = ({art}) => {
  const f = useCurrentFrame() + T.grown;
  const ref = useRef<HTMLCanvasElement>(null);
  const kick = f < T.burst ? 0 : Math.exp(-(f - T.burst) / 6);
  const z = 1 + 0.02 * kick;
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.save();
    c.translate(W / 2, H * 0.7);
    c.scale(z, z);
    c.translate(-W / 2, -H * 0.7);
    drawSky(c, art, f);
    drawYard(c, art, f);
    c.restore();
    petals(c, f);
    if (kick > 0.03) {
      c.fillStyle = `rgba(255,244,214,${0.55 * kick})`;
      c.fillRect(0, 0, W, H);
    }
  });
  const t = inOut(seg(f, T.tilt[0], T.tilt[1], (n) => n)) * 1200;
  const w = seg(f, T.burst + 8, T.burst + 40, inOut);
  const tag = f - T.wish - 14;
  const shade = '0 3px 0 rgba(9,52,92,0.55), 0 8px 30px rgba(6,40,78,0.55)';
  const word = (at: number) => {
    const p = seg(f, at, at + 24);
    return {display: 'inline-block', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 46}px)`} as const;
  };
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} />
      {f > T.burst && t < 1190 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 14 + t, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: SCRIPT, fontSize: 138, lineHeight: '200px', color: '#fff', textShadow: shade, clipPath: `inset(-20px ${(1 - w) * 100}% -40px 0)`}}>Happy New Year</div>
      )}
      {f >= T.wish && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 74, lineHeight: '96px', color: '#fff', textShadow: shade}}><span style={word(T.wish)}>Have an</span></div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 332, textAlign: 'center', fontFamily: SCRIPT, fontSize: 208, lineHeight: '236px', color: '#fff', textShadow: shade}}><span style={word(T.wish + 7)}>Exceptional</span></div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 564, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 74, lineHeight: '96px', color: '#fff', textShadow: shade}}><span style={word(T.wish + 14)}>Year Ahead</span></div>
          {tag > 0 && (
            <div style={{position: 'absolute', left: 190, top: 780, width: 700, height: 250, boxShadow: '0 26px 60px rgba(10,40,80,0.38)', transform: `translateY(${(1 - spring(tag, 7, 0.22)) * 240}px) rotate(${(1 - spring(tag, 9, 0.22)) * 5}deg)`, opacity: Math.min(1, tag / 6)}}>
              <Face shift={0} big />
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{at: number; file: string; v: number; rate?: number}> = ({at, file, v, rate = 1}) => (
  <Sequence from={Math.max(0, Math.round(at))}><Audio src={staticFile(`audio/${file}.wav`)} volume={v} playbackRate={rate} /></Sequence>
);

export const Card: React.FC = () => {
  const art = useArt();
  if (!art) return null;
  return (
    <AbsoluteFill style={{background: C.blue}}>
      <Sequence durationInFrames={T.grown}><Opening art={art} /></Sequence>
      <Sequence from={T.grown}><Yard art={art} /></Sequence>
      <Audio src={staticFile('audio/music.mp3')} volume={0.95} />
      <Sfx at={T.open} file="whoosh" v={0.3} />
      <Sfx at={T.open + 24} file="sparkle" v={0.28} />
      {[2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5].map((b, i) => <Sfx key={b} at={bar(b)} file={i % 2 ? 'firework2' : 'firework1'} v={0.13} />)}
      <Sfx at={T.hook[1]} file="steel" v={0.16} />
      <Sfx at={T.burst} file="firework1" v={0.6} />
      <Sfx at={T.burst + 2} file="sparkle" v={0.3} />
      {[6.25, 6.5, 6.75, 7, 7.25, 7.5].map((b, i) => <Sfx key={b} at={bar(b)} file={i % 2 ? 'firework1' : 'firework2'} v={0.24} />)}
      <Sfx at={T.tilt[0] + 4} file="whoosh" v={0.2} />
      <Sfx at={T.wish + 14} file="sparkle" v={0.22} />
      {[8, 8.35].map((b) => <Sfx key={b} at={bar(b)} file="firework2" v={0.16} />)}
    </AbsoluteFill>
  );
};
