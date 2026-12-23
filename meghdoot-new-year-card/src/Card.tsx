import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Art, drawSky, drawYard} from './scene';
import {bar, C, FONT, H, inOut, lin, mix, seg, W} from './theme';
import {T} from './time';

const FILES: Record<keyof Art, string> = {sky: 'art/sky.webp', yard: 'art/yard.webp', crane: 'art/crane.webp', truck: 'art/truck.webp', num: 'art/num.webp', logo: 'logo.png'};
const useArt = () => {
  const [art, set] = useState<Art | null>(null);
  const [h] = useState(() => delayRender('artwork'));
  useEffect(() => {
    Promise.all([
      Promise.all(Object.entries(FILES).map(async ([k, f]) => {
        const im = new Image();
        im.src = staticFile(f);
        await im.decode();
        return [k, im] as const;
      })),
      document.fonts.load(`40px ${FONT}`),
    ]).then(([e]) => {
      set(Object.fromEntries(e) as Art);
      continueRender(h);
    });
  }, [h]);
  return art;
};

// The hands photo is 1024 wide; the card in it sits at 161,482 and is 694 x 446.
const K = W / 1024;
const HY = -96;
const CARD = {x: 161 * K, y: 482 * K + HY, w: 694 * K, h: 446 * K};
const PAPER = `linear-gradient(160deg, #FFFFFF 0%, #FFFFFF 45%, ${C.light} 100%)`;
const LINE = `linear-gradient(90deg, ${C.orange}, ${C.blue})`;
const type = (size: number, color: string): React.CSSProperties => ({fontFamily: FONT, fontSize: size, lineHeight: 1.3, color, WebkitTextStroke: `${size * 0.022}px ${color}`, whiteSpace: 'nowrap', textAlign: 'center'});

const Front: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: PAPER}}>
    <Img src={staticFile('logo.png')} style={{position: 'absolute', left: '50%', top: 48, width: 330, transform: 'translateX(-50%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 176, ...type(46, C.ink)}}>Happy New Year</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 246, ...type(116, C.orange), WebkitTextStroke: '0px'}}>
      <span style={{WebkitTextStroke: `4px ${C.orange}`}}>20</span><span style={{color: C.blue, WebkitTextStroke: `4px ${C.blue}`}}>27</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, background: LINE}} />
  </div>
);
const End: React.FC<{f: number}> = ({f}) => {
  const s = (a: number) => seg(f, T.close[1] - 14 + a, T.close[1] + 10 + a);
  const up = (a: number): React.CSSProperties => ({opacity: Math.min(1, s(a) * 1.3), transform: `translateY(${(1 - s(a)) * 18}px)`});
  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER}}>
      <Img src={staticFile('logo.png')} style={{position: 'absolute', left: (CARD.w - 520) / 2, top: 54, width: 520}} />
      <div style={{position: 'absolute', left: '50%', top: 196, height: 4, width: 300 * s(0), transform: 'translateX(-50%)', background: LINE}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 226, ...type(38, C.ink), ...up(3)}}>Have an</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 276, ...type(66, C.orange), ...up(7)}}>Exceptional</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 368, ...type(38, C.ink), ...up(11)}}>Year Ahead</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, background: LINE}} />
    </div>
  );
};

const Wall: React.FC = () => (
  <AbsoluteFill style={{background: C.blue}}>
    {Array.from({length: 8}, (_, r) => Array.from({length: 6}, (_, c) => (
      <Img key={`${r}-${c}`} src={staticFile('emblem.png')} style={{position: 'absolute', left: c * 232 + (r % 2 ? 116 : 0) - 70, top: r * 188 - 20, width: 84, filter: 'brightness(0) invert(1)', opacity: 0.085}} />
    )))}
    <AbsoluteFill style={{background: 'radial-gradient(80% 62% at 50% 46%, rgba(255,255,255,0.24), rgba(255,255,255,0) 70%)'}} />
  </AbsoluteFill>
);

const Film: React.FC<{art: Art}> = ({art}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const ending = f >= T.shrink[0];
  const g = ending ? 1 - seg(f, T.shrink[0], T.shrink[1], inOut) : seg(f, T.grow, T.grown, inOut);
  const theta = ending ? (1 - seg(f, T.close[0], T.close[1], inOut)) * 172 : seg(f, T.open, T.opened, inOut) * 172;
  const bob = Math.sin(f * 0.06) * 3 * (1 - g);
  const enter = (1 - seg(f, -6, 26)) * 240;
  const zoom = ending ? mix(1.235, 1, g) : 1;
  const r = {x: mix(CARD.x, 0, g), y: mix(CARD.y + bob, 0, g), w: mix(CARD.w, W, g), h: mix(CARD.h, H, g)};
  const s = mix(0.69, 1, g);
  const P = {x: W / 2, y: mix(ending ? 600 : 742, H / 2, g)};
  const kick = f < T.burst ? 0 : Math.exp(-(f - T.burst) / 6);
  const inside = theta >= 2;
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    if (!inside) return;
    const layer = (top: number, draw: () => void) => {
      c.save();
      c.beginPath();
      c.rect(r.x, r.y - top, r.w, r.h + top);
      c.clip();
      c.translate(r.x + r.w / 2, r.y + r.h / 2);
      c.scale(s, s);
      c.translate(-P.x, -P.y);
      draw();
      c.restore();
    };
    layer(0, () => drawSky(c, art, f));
    // the crane stands up out of the page like a pop-up card
    layer(ending ? 0 : 420 * seg(f, T.open + 24, T.opened + 4, inOut), () => drawYard(c, art, f));
    if (kick > 0.03 && !ending) {
      c.fillStyle = `rgba(255,246,224,${0.5 * kick})`;
      c.fillRect(0, 0, W, H);
    }
  });
  const hand = (side: 'l' | 'r') => (
    <Img src={staticFile(`art/hand-${side}.webp`)} style={{position: 'absolute', left: 0, top: HY + bob, width: W, transform: `translate(${(side === 'l' ? -1 : 1) * g * 640}px, ${g * 420}px) scale(${1 + g * 0.35})`, transformOrigin: side === 'l' ? '10% 60%' : '90% 60%', filter: 'drop-shadow(0 10px 16px rgba(0,24,50,0.26))'}} />
  );
  const back = theta > 90;
  const cover = (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: CARD.w, height: r.h, perspective: 2600, perspectiveOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 50%', transform: `rotateY(${-theta}deg)`, transformStyle: 'preserve-3d'}}>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', overflow: 'hidden'}}>
          {ending ? <End f={f} /> : <Front />}
          <div style={{position: 'absolute', inset: 0, background: `rgba(20,30,50,${Math.min(0.3, theta / 300)})`}} />
        </div>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: PAPER}}>
          <div style={{position: 'absolute', inset: 0, background: `rgba(20,30,50,${0.26 * (1 - seg(theta, 90, 170, lin))})`}} />
        </div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Wall />
      <AbsoluteFill style={{transform: `translateY(${enter + (ending ? 27 * (1 - g) : 0)}px) scale(${zoom})`, transformOrigin: `50% ${CARD.y + CARD.h / 2}px`}}>
        <div style={{position: 'absolute', left: r.x + 14, top: r.y + 26, width: r.w - 28, height: r.h - 20, boxShadow: `0 34px 70px rgba(0,24,50,${0.42 * (1 - g)})`}} />
        <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
        {!back && cover}
        {g < 0.99 && hand('r')}
        {g < 0.99 && hand('l')}
        {back && g < 0.98 && cover}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{at: number; file: string; v: number}> = ({at, file, v}) => (
  <Sequence from={Math.round(at)}><Audio src={staticFile(`audio/${file}.wav`)} volume={v} /></Sequence>
);

export const Card: React.FC = () => {
  const art = useArt();
  if (!art) return null;
  return (
    <AbsoluteFill style={{background: C.blue}}>
      <Film art={art} />
      <Audio src={staticFile('audio/music.mp3')} />
      <Sfx at={T.open} file="whoosh" v={0.22} />
      <Sfx at={bar(3)} file="firework2" v={0.1} />
      <Sfx at={bar(4)} file="firework1" v={0.1} />
      <Sfx at={T.hook[1]} file="steel" v={0.14} />
      <Sfx at={T.burst} file="firework1" v={0.45} />
      <Sfx at={T.burst + 30} file="firework2" v={0.18} />
      <Sfx at={T.burst + 75} file="firework1" v={0.15} />
      <Sfx at={T.shrink[0]} file="whoosh" v={0.22} />
    </AbsoluteFill>
  );
};
