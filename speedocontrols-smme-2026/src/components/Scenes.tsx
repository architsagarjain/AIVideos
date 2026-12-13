import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, CARD, FONT_DISPLAY, FONT_TEXT, FOOTER_H, SAFE_BOTTOM, photo} from '../theme';
import {Card, Header, KenBurns, Page, Pic, ProgressLine} from './Photo';
import {Caption, Label, Pin, RevealWords} from './Text';
import {InType, OutType, Shot} from './Transitions';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const gradientBar = `linear-gradient(90deg, ${C.orange}, ${C.blue})`;

// Steel-sheen streaks sweeping across the intro.
const Streaks: React.FC = () => {
  const frame = useCurrentFrame();
  const streak = (color: string, h: number, delay: number, y: number) => {
    const p = interpolate(frame, [delay, delay + 22], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    return (
      <div
        style={{
          position: 'absolute',
          left: -1300 + p * 1900,
          top: y - p * 520,
          width: 900,
          height: h,
          borderRadius: h,
          background: `linear-gradient(90deg, transparent, ${color})`,
          transform: 'rotate(-30deg)',
          opacity: Math.sin(p * Math.PI),
        }}
      />
    );
  };
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {streak(C.orange, 14, 0, 980)}
      {streak(C.muted, 8, 3, 1040)}
      {streak(C.blue, 11, 6, 1100)}
    </AbsoluteFill>
  );
};

export const LogoIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: frame - 6, fps, config: {damping: 14, stiffness: 110, mass: 0.8}});
  const reveal = interpolate(frame, [10, 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const drift = interpolate(frame, [0, 135], [1, 1.05]);
  const line = interpolate(frame, [52, 76], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <Page>
      <Streaks />
      <AbsoluteFill style={{bottom: FOOTER_H, height: 'auto', alignItems: 'center', justifyContent: 'center', transform: `scale(${drift})`}}>
        <div
          style={{
            width: 900,
            transform: `scale(${0.8 + 0.2 * pop})`,
            opacity: interpolate(frame, [6, 12], [0, 1], clamp),
            clipPath: `inset(-10% ${(1 - reveal) * 100}% -10% -10%)`,
          }}
        >
          <Img src={staticFile('logo.png')} style={{width: '100%', display: 'block'}} />
        </div>
        <div style={{marginTop: 54, height: 6, width: 620 * line, borderRadius: 3, background: gradientBar}} />
        <div style={{marginTop: 30}}>
          <Label text="At SMME 2026 · Kolkata" delay={64} color={C.muted} size={26} />
        </div>
      </AbsoluteFill>
    </Page>
  );
};

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = interpolate(frame, [40, 54], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const card = spring({frame: frame - 8, fps: 30, config: {damping: 200}, durationInFrames: 26});
  return (
    <Page>
      <Header animate />
      <div style={{position: 'absolute', left: 48, right: 48, top: 168, display: 'flex', flexDirection: 'column', gap: 6}}>
        <Label text="Speed-O-Controls at" delay={10} size={28} />
        <RevealWords text="SMME 2026" delay={16} size={150} weight={900} lineHeight={1} accent={{SMME: C.orange}} />
        <div
          style={{
            marginTop: 10,
            opacity: sub,
            transform: `translateY(${(1 - sub) * 20}px)`,
            fontFamily: FONT_TEXT,
            fontWeight: 500,
            fontSize: 32,
            lineHeight: 1.3,
            color: C.muted,
            maxWidth: 900,
          }}
        >
          International Steel, Metallurgy &amp; Material Exhibition &amp; Conference
        </div>
      </div>
      <Card x={CARD.x} y={590} w={CARD.w} h={SAFE_BOTTOM - 590} style={{transform: `translateY(${(1 - card) * 760}px)`}}>
        <KenBurns pic={{n: photo(2), fx: 55, fy: 45, zoom: [1.14, 1.03]}} />
      </Card>
    </Page>
  );
};

// ---- Event details: date, venue and stall as cards.

const CalendarIcon: React.FC<{color: string}> = ({color}) => (
  <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
    <path d="M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2" />
  </svg>
);
const StallIcon: React.FC<{color: string}> = ({color}) => (
  <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l2-5h14l2 5" />
    <path d="M3 9h18v2H3z" />
    <path d="M5 11v9h14v-9M9 20v-5h6v5" />
  </svg>
);

const InfoCard: React.FC<{icon: React.ReactNode; label: string; value: string; delay: number; strong?: boolean}> = ({
  icon,
  label,
  value,
  delay,
  strong,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 15, stiffness: 140}});
  return (
    <div
      style={{
        height: 136,
        borderRadius: 26,
        background: strong ? `linear-gradient(100deg, ${C.orangeDeep}, ${C.orange})` : C.white,
        boxShadow: strong ? '0 20px 44px rgba(139,16,20,0.35)' : '0 16px 36px rgba(30,29,31,0.10)',
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        padding: '0 30px',
        opacity: s,
        transform: `translateX(${(1 - s) * -80}px)`,
      }}
    >
      <div
        style={{
          width: 84,
          height: 84,
          borderRadius: 42,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: strong ? 'rgba(255,255,255,0.16)' : 'rgba(139,16,20,0.08)',
        }}
      >
        {icon}
      </div>
      <div style={{fontFamily: FONT_DISPLAY}}>
        <div style={{fontWeight: 700, fontSize: 22, letterSpacing: '0.2em', color: strong ? 'rgba(255,255,255,0.8)' : C.muted}}>{label}</div>
        <div style={{fontWeight: 800, fontSize: 40, color: strong ? C.white : C.ink, marginTop: 4}}>{value}</div>
      </div>
    </div>
  );
};

export const InfoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const card = spring({frame: frame - 30, fps: 30, config: {damping: 200}, durationInFrames: 26});
  return (
    <Page>
      <Header />
      <div style={{position: 'absolute', left: 40, right: 40, top: 160, display: 'flex', flexDirection: 'column', gap: 18}}>
        <InfoCard icon={<CalendarIcon color={C.orange} />} label="DATES" value="8 – 10 December 2026" delay={4} />
        <InfoCard icon={<Pin size={44} color={C.orange} />} label="VENUE · NEW TOWN, KOLKATA" value="Biswa Bangla Exhibition Center" delay={10} />
        <InfoCard icon={<StallIcon color={C.white} />} label="FIND US AT" value="Hall B · Stall No. 113" delay={16} strong />
      </div>
      <Card x={CARD.x} y={640} w={CARD.w} h={SAFE_BOTTOM - 640} style={{transform: `translateY(${(1 - card) * 720}px)`}}>
        <KenBurns pic={{n: photo(3), fx: 50, fy: 50, zoom: [1.03, 1.12]}} />
      </Card>
    </Page>
  );
};

// ---- Photo sections: shots change inside one card, captions sit underneath.

export type CardShot = {at: number; enter: InType; T: number; pic: Pic; origin?: [number, number]};
export type CardCaption = {from: number; to: number; label: string; text: string; size?: number; accent?: Record<string, string>};

const outFor = (e: InType): OutType => (e === 'whip' || e === 'zoom' || e === 'push' ? e : 'none');

// `lead` = frames this section is on screen before its own cut (when it transitions in over the previous one).
export const PhotoSection: React.FC<{shots: CardShot[]; captions: CardCaption[]; lead?: number}> = ({shots, captions, lead = 0}) => {
  const {durationInFrames} = useVideoConfig();
  return (
    <Page>
      <Header />
      <Card x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h}>
        {shots.map((s, i) => {
          const next = shots[i + 1];
          const from = i === 0 ? 0 : lead + s.at - Math.floor(s.T / 2);
          const end = next ? lead + next.at + Math.ceil(next.T / 2) : durationInFrames;
          return (
            <Sequence key={i} from={from} durationInFrames={end - from} layout="none">
              <Shot
                enter={i === 0 ? 'cut' : s.enter}
                enterT={i === 0 ? 0 : s.T}
                exit={next ? outFor(next.enter) : 'none'}
                exitT={next ? next.T : 0}
                origin={s.origin ?? [CARD.w / 2, CARD.h / 2]}
              >
                <KenBurns pic={s.pic} />
              </Shot>
            </Sequence>
          );
        })}
      </Card>
      <ProgressLine y={CARD.y + CARD.h + 20} start={lead} />
      {captions.map((c) => (
        <Sequence key={c.from} from={lead + c.from} durationInFrames={c.to - c.from}>
          <Caption label={c.label} text={c.text} size={c.size} accent={c.accent} />
        </Sequence>
      ))}
    </Page>
  );
};

// ---- Three product close-ups with brand values on top.

export const Triptych: React.FC = () => {
  const frame = useCurrentFrame();
  const strips: Pic[] = [
    {n: photo(7), fx: 30, fy: 60},
    {n: photo(10), fx: 75, fy: 60},
    {n: photo(9), fx: 55, fy: 60},
  ];
  const gap = 16;
  const w = (CARD.w - gap * 2) / 3;
  const top = CARD.y;
  const h = SAFE_BOTTOM - top;
  const lines = ['PRECISION.', 'CONTROL.', 'RELIABILITY.'];
  return (
    <Page>
      <Header />
      {strips.map((pic, i) => {
        const p = interpolate(frame, [i * 5, i * 5 + 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        return (
          <Card key={pic.n} x={CARD.x + i * (w + gap)} y={top} w={w} h={h} style={{clipPath: `inset(${(1 - p) * 100}% 0 0 0 round 32px)`}}>
            <KenBurns pic={{...pic, zoom: [1.12, 1.2]}} />
          </Card>
        );
      })}
      <AbsoluteFill style={{top, height: h, justifyContent: 'center', alignItems: 'center', gap: 18}}>
        {lines.map((l, i) => {
          const d = 15 + i * 15;
          const bar = interpolate(frame, [d, d + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          return (
            <div key={l} style={{position: 'relative', padding: '10px 28px'}}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.96)',
                  boxShadow: '0 14px 30px rgba(30,29,31,0.22)',
                  borderLeft: `10px solid ${i === 1 ? C.blue : C.orange}`,
                  transform: `scaleX(${bar})`,
                  transformOrigin: 'left',
                }}
              />
              <div style={{position: 'relative'}}>
                <RevealWords text={l} delay={d + 4} size={72} weight={900} />
              </div>
            </div>
          );
        })}
        <div style={{marginTop: 16, position: 'relative', padding: '10px 26px'}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 999,
              background: gradientBar,
              opacity: interpolate(frame, [62, 72], [0, 1], clamp),
            }}
          />
          <div style={{position: 'relative'}}>
            <RevealWords text="Crane control solutions" delay={64} stagger={2} size={34} weight={700} color={C.white} align="center" />
          </div>
        </div>
      </AbsoluteFill>
    </Page>
  );
};

// ---- On the music's drop: THANK YOU over a burst of booth photos.

export const ThankYou: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tiles: Pic[] = [
    {n: photo(2), fx: 55, fy: 45},
    {n: photo(6), fx: 50, fy: 50},
    {n: photo(7), fx: 40, fy: 60},
    {n: photo(8), fx: 45, fy: 50},
  ];
  const top = 470;
  const gap = 20;
  const tw = (CARD.w - gap) / 2;
  const th = (SAFE_BOTTOM - top - gap) / 2;
  const punch = spring({frame, fps, config: {damping: 9, stiffness: 180}});
  return (
    <Page>
      <Header />
      <div style={{position: 'absolute', left: 48, right: 48, top: 160, display: 'flex', flexDirection: 'column', gap: 4}}>
        <div style={{transform: `scale(${0.7 + 0.3 * punch})`, transformOrigin: 'left center'}}>
          <RevealWords text="THANK YOU" delay={0} stagger={3} size={150} weight={900} color={C.orange} lineHeight={1} />
        </div>
        <RevealWords text="for visiting us at SMME 2026" delay={10} stagger={2} size={46} weight={700} accent={{SMME: C.orange, '2026': C.orange}} />
      </div>
      {tiles.map((t, i) => {
        const s = spring({frame: frame - 6 - i * 4, fps, config: {damping: 13, stiffness: 150}});
        const x = CARD.x + (i % 2) * (tw + gap);
        const y = top + Math.floor(i / 2) * (th + gap);
        return (
          <Card
            key={t.n}
            x={x}
            y={y}
            w={tw}
            h={th}
            style={{opacity: s, transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * (i % 2 ? 6 : -6)}deg)`}}
          >
            <KenBurns pic={{...t, zoom: [1.05, 1.15]}} />
          </Card>
        );
      })}
    </Page>
  );
};

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const logo = spring({frame: frame - 14, fps, config: {damping: 16, stiffness: 110}});
  const line = interpolate(frame, [30, 52], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const mk = interpolate(frame, [64, 80], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const tags = ['#SpeedOControls', '#SMME2026', '#CraneControls'];
  return (
    <Page>
      <AbsoluteFill style={{bottom: FOOTER_H, height: 'auto', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 860, opacity: logo, transform: `scale(${0.85 + 0.15 * logo}) translateY(${(1 - logo) * 30}px)`}}>
          <Img src={staticFile('logo.png')} style={{width: '100%', display: 'block'}} />
        </div>
        <div style={{marginTop: 50, height: 6, width: 620 * line, borderRadius: 3, background: gradientBar}} />
        <div style={{marginTop: 36, display: 'flex', gap: 20}}>
          {tags.map((t, i) => {
            const s = spring({frame: frame - 40 - i * 6, fps, config: {damping: 14}});
            const col = i === 1 ? C.blue : C.orange;
            return (
              <div
                key={t}
                style={{
                  padding: '12px 22px',
                  borderRadius: 999,
                  background: C.white,
                  border: `2px solid ${col}`,
                  color: i === 1 ? C.blueDeep : C.orange,
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 700,
                  fontSize: 30,
                  opacity: s,
                  transform: `translateY(${(1 - s) * 24}px)`,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 30}}>
          <Label text="Hall B · Stall 113 · Biswa Bangla Exhibition Center" delay={56} color={C.muted} size={22} />
        </div>
        <div style={{marginTop: 70, opacity: mk, transform: `translateY(${(1 - mk) * 20}px)`}}>
          <Img src={staticFile('mk_logo.png')} style={{width: 240, display: 'block'}} />
        </div>
      </AbsoluteFill>
    </Page>
  );
};
