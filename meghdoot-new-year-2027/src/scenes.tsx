import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {Confetti, Hook, Label, Page, Photo, Words, clamp, lower, out, settle, useT} from './kit';
import {BAR, BEAT, C, DISPLAY, ROAD_Y, WIDTH, gradient, photo} from './theme';

export const Opening: React.FC = () => {
  const t = useT();
  const first = t < BAR;
  return (
    <Page>
      <Photo name="drone" y={640} h={ROAD_Y - 640} cut="top" fx={62} fy={40} />
      <div style={{position: 'absolute', left: 0, top: 176, width: WIDTH, display: 'flex', justifyContent: 'center'}}>
        {'2026'.split('').map((d, i) => {
          const s = spring({frame: t - 4 - i * 3, fps: 30, config: {damping: 13, stiffness: 130}});
          return (
            <span
              key={i}
              style={{
                fontFamily: DISPLAY, fontWeight: 900, fontSize: 400, lineHeight: 0.86, width: 252, textAlign: 'center',
                backgroundImage: `linear-gradient(120deg, ${C.orange} 10%, ${C.blue} 90%)`, backgroundSize: '1008px 400px', backgroundPosition: `${-i * 252}px 0`,
                WebkitBackgroundClip: 'text', color: 'transparent', transform: `translateY(${(1 - s) * 260}px)`, opacity: Math.min(1, s * 2),
              }}
            >
              {d}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 556}}>
        {first ? (
          <Words text="Our year in review" delay={14} size={64} align="center" />
        ) : (
          <Words text="If we had to pick one word…" delay={BAR} size={64} align="center" accent={{one: C.orange, 'word…': C.orange}} />
        )}
      </div>
    </Page>
  );
};

export const Breakthrough: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [-6, 4], [-1, 0], {...clamp, easing: out});
  const b = interpolate(t, [0, 10], [1, 0], {...clamp, easing: out});
  const shake = t >= 4 && t < 22 ? Math.sin(t * 2.6) * 9 * Math.exp(-(t - 4) / 5) : 0;
  const line = (text: string, x: number, bg: string): React.ReactNode => (
    <div style={{width: 1010, padding: '4px 0 14px', textAlign: 'center', background: bg, color: C.white, borderRadius: 20, fontFamily: DISPLAY, fontWeight: 900, fontSize: 192, lineHeight: 1, letterSpacing: '-0.02em', transform: `translateX(${x * 1150}px)`, boxShadow: '0 24px 50px rgba(29,36,51,0.30)'}}>
      {text}
    </div>
  );
  return (
    <Page>
      <AbsoluteFill style={{transform: `translate(${shake}px, ${-shake}px)`}}>
        <Photo name="lift" h={ROAD_Y} cut="none" fy={35} zoom={[1.16, 1.04]} />
        <div style={{position: 'absolute', left: 35, top: 760, display: 'flex', flexDirection: 'column', gap: 16}}>
          {line('BREAK', a, C.orange)}
          {line('THROUGH', b, C.blue)}
        </div>
      </AbsoluteFill>
    </Page>
  );
};

// A 2026 number, lowered in by crane and set down on beat 2 (LAND).
export const LAND = BEAT;
export const Stat: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  accent: Record<string, string>;
  color: string;
  pic: React.ReactNode;
  hookX: number;
}> = ({value, prefix = '', suffix = '', label, accent, color, pic, hookX}) => {
  const t = useT();
  const n = Math.round(interpolate(t, [-6, LAND], [0, value], {...clamp, easing: out}));
  const up = lower(t, -8, LAND) * 1150;
  const s = settle(t, LAND);
  const hookUp = interpolate(t, [LAND + 6, LAND + 26], [0, 1250], {...clamp, easing: Easing.in(Easing.cubic)});
  const released = t > LAND + 6;
  return (
    <Page>
      {pic}
      <div style={{position: 'absolute', left: 52, top: 790 - up, fontFamily: DISPLAY, fontWeight: 900, fontSize: 350, lineHeight: 0.8, letterSpacing: '-0.05em', color, fontVariantNumeric: 'tabular-nums', transformOrigin: 'left bottom', transform: `scale(${1 + s * 0.05}, ${1 - s * 0.09})`, textShadow: `0 0 26px ${C.light}, 0 0 8px ${C.light}`}}>
        {prefix}{n}{suffix}
      </div>
      <Hook x={hookX} y={720 - up - hookUp} sling={released ? 0 : 90} />
      <div style={{position: 'absolute', left: 60, right: 50, top: 1106}}>
        <Words text={label} delay={LAND - 6} size={62} accent={accent} />
      </div>
    </Page>
  );
};

export const Growth: React.FC = () => (
  <Stat value={2} suffix="×" color={C.orange} hookX={250} label="growth over 2025" accent={{growth: C.orange}} pic={<><Photo name="steel" h={820} fy={[30, 8]} /><Bars /></>} />
);
const Bars: React.FC = () => {
  const t = useT();
  const bar = (h: number, d: number, col: string, year: string) => {
    const p = interpolate(t, [d, d + 18], [0, 1], {...clamp, easing: out});
    return (
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
        <div style={{width: 130, height: h * p, background: col, borderRadius: '14px 14px 0 0'}} />
        <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 30, color: C.muted}}>{year}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', right: 70, bottom: 1350 - 1236, display: 'flex', alignItems: 'flex-end', gap: 26}}>
      {bar(160, 8, '#9AD0EA', '2025')}
      {bar(320, LAND, C.blue, '2026')}
    </div>
  );
};

const STATES = ['Maharashtra', 'Gujarat', 'Karnataka', 'Tamil Nadu', 'Andhra Pradesh', 'Chhattisgarh', 'Madhya Pradesh', 'Jharkhand', 'Odisha'];
export const States: React.FC = () => {
  const t = useT();
  return (
    <Page>
      <Photo name="truck" h={690} fx={[88, 74]} fy={60} zoom={[1.02, 1.08]} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 706}}>
        <Words text="On the move in 9 states" delay={-8} size={78} accent={{'9': C.orange, states: C.orange}} />
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 832, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16}}>
        {STATES.map((s, i) => {
          const p = spring({frame: t - 6 - i * 3, fps: 30, config: {damping: 14, stiffness: 170}});
          const col = i % 2 ? C.blue : C.orange;
          return (
            <div key={s} style={{height: 118, borderRadius: 18, background: C.white, borderLeft: `10px solid ${col}`, boxShadow: '0 10px 26px rgba(29,36,51,0.10)', display: 'flex', alignItems: 'center', paddingLeft: 20, fontFamily: DISPLAY, fontWeight: 700, fontSize: 33, lineHeight: 1.08, color: C.ink, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 60}px)`}}>
              {s}
            </div>
          );
        })}
      </div>
    </Page>
  );
};

export const Proudest: React.FC = () => {
  const t = useT();
  const p = interpolate(t, [4, 22], [1, 0], {...clamp, easing: out});
  return (
    <Page>
      <Photo name="airport" h={ROAD_Y} cut="none" fx={40} fy={[0, 30]} zoom={[1.0, 1.07]} />
      <div style={{position: 'absolute', left: 36, right: 36, top: 918, height: 306, borderRadius: 28, background: C.white, boxShadow: '0 24px 60px rgba(29,36,51,0.30)', transform: `translateY(${p * 480}px)`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 14, background: `linear-gradient(${C.orange}, ${C.blue})`}} />
        <div style={{position: 'absolute', left: 52, right: 30, top: 34, display: 'flex', flexDirection: 'column', gap: 16}}>
          <Label text="Our proudest moment" delay={14} />
          <Words text="Our spider lift, hired again at Navi Mumbai Airport" delay={20} size={68} accent={{Navi: C.orange, Mumbai: C.orange, Airport: C.orange}} />
        </div>
      </div>
    </Page>
  );
};

export const Landmark: React.FC = () => (
  <Page>
    <Photo name="jamnagar" h={840} fx={42} fy={50} zoom={[1.12, 1.03]} />
    <div style={{position: 'absolute', left: 52, right: 40, top: 866, display: 'flex', flexDirection: 'column', gap: 12}}>
      <Label text="A landmark project" delay={2} />
      <Words text="Reliance New Energy Project, Jamnagar" delay={5} size={92} weight={900} accent={{Jamnagar: C.orange}} />
    </div>
  </Page>
);

export const People: React.FC = () => {
  const t = useT();
  const card = (years: number, name: string, at: number, col: string) => {
    const up = lower(t, at - 20, at) * 1320;
    const s = settle(t, at);
    return (
      <div style={{flex: 1, height: 296, borderRadius: 26, background: C.white, borderTop: `12px solid ${col}`, boxShadow: '0 18px 44px rgba(29,36,51,0.16)', padding: '14px 32px', transform: `translateY(${-up + s * 8}px)`, fontFamily: DISPLAY}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 14, color: col}}>
          <span style={{fontWeight: 900, fontSize: 176, lineHeight: 1, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums'}}>{years}</span>
          <span style={{fontWeight: 800, fontSize: 46}}>years</span>
        </div>
        <div style={{fontWeight: 800, fontSize: 54, color: C.ink}}>{name}</div>
      </div>
    );
  };
  return (
    <Page>
      <Photo name="jersey" h={810} fx={[30, 42]} fy={40} zoom={[1.02, 1.1]} />
      <div style={{position: 'absolute', left: 50, right: 40, top: 826}}>
        <Words text="Our people, our strength" delay={0} size={72} accent={{strength: C.orange}} />
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 936, display: 'flex', gap: 26}}>
        {card(22, 'Raju Sahu', BEAT * 2, C.orange)}
        {card(46, 'L. Shete', BEAT * 4, C.blue)}
      </div>
    </Page>
  );
};

export const ThankYou: React.FC = () => (
  <Page>
    <Photo name="cheer" h={840} fx={50} fy={90} zoom={[1.02, 1.14]} />
    <div style={{position: 'absolute', left: 52, right: 40, top: 850}}>
      <Words text="Thank you" delay={-2} size={186} weight={900} accent={{Thank: C.orange, you: C.orange}} />
      <Words text="to every customer, for your continued trust." delay={10} size={62} />
    </div>
  </Page>
);

// The hook lifts the 6 off 2026 and sets down the 7. t = 0 at the cut, HIT_T on the music's lift.
export const HIT_T = BAR * 1.5;
const DIGIT_W = 250;
const DIGIT_X = 40;
const DIGIT_TOP = 420;
export const Swap: React.FC = () => {
  const t = useT();
  const grab = 22;
  const down6 = lower(t, -4, grab);
  const lift = interpolate(t, [grab + 6, grab + 34], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const down7 = lower(t, grab + 38, HIT_T);
  const hit = t >= HIT_T;
  const k = t - HIT_T;
  const s = settle(t, HIT_T);
  const release = interpolate(k, [3, 15], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const sway = Math.sin(t * 0.13) * 3 * (hit ? 0 : Math.max(lift, down7 > 0 && lift === 1 ? down7 : 0));
  const top = 1000;
  const lastX = DIGIT_X + DIGIT_W * 3;
  const hookY = lift < 1 ? DIGIT_TOP - 62 - (down6 + lift) * top : DIGIT_TOP - 62 - (down7 + release) * top;
  const attached = (t > grab && lift < 1) || (lift === 1 && k < 3);
  const rise = interpolate(k, [0, 16], [1, 0], {...clamp, easing: out});
  const digit: React.CSSProperties = {position: 'absolute', top: DIGIT_TOP, width: DIGIT_W, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 900, fontSize: 400, lineHeight: 0.86};
  const pulse = hit ? 1 + 0.05 * Math.exp(-k / 6) : 1;
  return (
    <Page>
      {hit && (
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${rise * 620}px)`}}>
          <Photo name="team" y={800} h={550} cut="top" fx={62} fy={70} zoom={[1.0, 1.08]} />
        </div>
      )}
      <AbsoluteFill style={{transform: `scale(${pulse}) translateY(${s * 10}px)`, transformOrigin: '50% 45%'}}>
        {['2', '0', '2'].map((d, i) => (
          <div key={i} style={{...digit, left: DIGIT_X + i * DIGIT_W, color: hit ? C.blue : C.ink}}>{d}</div>
        ))}
        {lift < 1 && <div style={{...digit, left: lastX, color: C.ink, transform: `translateY(${-lift * top}px) rotate(${sway}deg)`, transformOrigin: '50% -60px'}}>6</div>}
        {lift === 1 && <div style={{...digit, left: lastX, color: C.orange, transform: `translateY(${-down7 * top}px) rotate(${sway}deg)`, transformOrigin: '50% -60px'}}>7</div>}
        {!hit && <div style={{position: 'absolute', left: DIGIT_X, width: DIGIT_W * 4, top: DIGIT_TOP + 338, height: 12, borderRadius: 6, background: gradient}} />}
      </AbsoluteFill>
      {release < 1 && <Hook x={lastX + DIGIT_W / 2} y={hookY} sling={attached ? 92 : 0} />}
      {!hit && (
        <>
          <Photo name="yard" y={900} h={ROAD_Y - 900} cut="top" fx={100} fy={68} zoom={[1.45, 1.55]} />
          <div style={{position: 'absolute', left: 30, right: 30, top: 800}}>
            <Words text="One last lift of the year…" delay={-2} size={78} weight={900} align="center" accent={{lift: C.orange}} />
          </div>
        </>
      )}
      {hit && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 214, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 900, fontSize: 122, letterSpacing: '-0.02em', color: C.ink, whiteSpace: 'nowrap', transform: `scale(${spring({frame: k - 9, fps: 30, config: {damping: 19, stiffness: 190}})})`}}>
          Happy New Year
        </div>
      )}
      <div style={{position: 'absolute', inset: 0, background: C.white, opacity: hit ? 0.85 * Math.exp(-k / 3.5) : 0}} />
      <ConfettiAt k={k} />
    </Page>
  );
};
const ConfettiAt: React.FC<{k: number}> = ({k}) => {
  const f = useCurrentFrame();
  return <Confetti at={f - k} />;
};

export const Wish: React.FC = () => {
  const t = useT();
  const row = (names: string[], y: number, dir: number, h: number) => (
    <div style={{position: 'absolute', top: y, left: 0, display: 'flex', gap: 20, transform: `translateX(${dir > 0 ? -760 + t * 2.4 : -120 - t * 2.4}px)`}}>
      {names.map((n, i) => (
        <div key={i} style={{width: 520, height: h, borderRadius: 26, overflow: 'hidden', flexShrink: 0, boxShadow: '0 14px 34px rgba(29,36,51,0.16)'}}>
          <Img src={photo(n)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: n === 'steel' ? '50% 75%' : n === 'truck' ? '80% 60%' : '60% 60%'}} />
        </div>
      ))}
    </div>
  );
  return (
    <Page>
      {row(['sany', 'jersey', 'jlg', 'yard'], 170, 1, 320)}
      <div style={{position: 'absolute', left: 50, right: 50, top: 520}}>
        <Words text="Have an exceptional year ahead." delay={2} size={124} weight={900} align="center" accent={{exceptional: C.orange}} />
      </div>
      {row(['green', 'truck', 'cheer', 'steel'], 990, -1, 330)}
    </Page>
  );
};

export const EndCard: React.FC = () => {
  const t = useT();
  const s = spring({frame: t - 2, fps: 30, config: {damping: 15, stiffness: 120}});
  const line = interpolate(t, [14, 34], [0, 1], {...clamp, easing: out});
  const tag = interpolate(t, [46, 60], [0, 1], {...clamp, easing: out});
  return (
    <Page>
      <Photo name="jlg" y={760} h={590} cut="top" fx={50} fy={52} zoom={[1.0, 1.08]} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Img src={staticFile('logo.png')} style={{width: 900, opacity: Math.min(1, s), transform: `scale(${0.85 + 0.15 * s})`}} />
        <div style={{marginTop: 44, height: 7, width: 640 * line, borderRadius: 4, background: gradient}} />
        <div style={{marginTop: 42}}>
          <Words text="We’re ready for more." delay={20} size={88} weight={900} align="center" accent={{'more.': C.orange}} />
        </div>
        <div style={{marginTop: 26, fontFamily: DISPLAY, fontWeight: 700, fontSize: 38, color: C.blue, opacity: tag}}>#MeghdootInfra &nbsp; #HappyNewYear2027</div>
      </div>
    </Page>
  );
};
