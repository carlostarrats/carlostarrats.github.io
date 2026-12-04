import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FontFaces, easeInOut, easeOut, prog} from './shared';

// Eloquii pilot, in the spirit of New Apology's "latest project" reel:
// quick cuts, a real shopping flow with a cursor, catalog and brand pieces
// pushed in full-bleed, emails sliding past, and the wordmark splitting apart.

const W = 1376;
const H = 780;
const FIELD = '#F0F0F0';

// Wordmark letters cut from an Eloquii email header (1176 x 152 overall).
const LETTERS: Array<[number, number]> = [
  [0, 118], [176, 134], [356, 174], [566, 184], [780, 150], [985, 75], [1110, 66],
];

const Wordmark: React.FC<{spread: number; scale: number; color?: 'white' | 'black'; opacity?: number}> = ({
  spread,
  scale,
  color = 'white',
  opacity = 1,
}) => {
  const total = 1176 * scale;
  return (
    <div style={{position: 'absolute', left: (W - total) / 2, top: (H - 152 * scale) / 2, width: total, height: 152 * scale, opacity}}>
      {LETTERS.map(([x, w], i) => {
        const center = x + w / 2 - 588; // distance from the middle of the word
        const dx = center * spread * scale;
        return (
          <Img
            key={i}
            src={staticFile(`eloquii/wm_${i}.png`)}
            style={{
              position: 'absolute',
              left: x * scale + dx,
              top: 0,
              width: w * scale,
              height: 152 * scale,
              filter: color === 'black' ? 'invert(1)' : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

// macOS arrow cursor
const Cursor: React.FC<{x: number; y: number; down?: boolean}> = ({x, y, down}) => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 26 26"
    style={{position: 'absolute', left: x, top: y, zIndex: 80, transform: `scale(${down ? 0.86 : 1})`, transformOrigin: '3px 3px'}}
  >
    <path d="M3 2 L3 21 L8 16.5 L11.5 24 L14.5 22.6 L11 15.4 L17.5 15.4 Z" fill="#000" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

// keyframed cursor path: [frame, x, y]
const path = (f: number, keys: Array<[number, number, number]>) => {
  const fr = keys.map((k) => k[0]);
  const ease = easeInOut;
  return {
    x: interpolate(f, fr, keys.map((k) => k[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}),
    y: interpolate(f, fr, keys.map((k) => k[2]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}),
  };
};

const BW = 1040; // browser width
const BH = 690;
const BAR = 34;

const Browser: React.FC<{children: React.ReactNode; url: string; style?: React.CSSProperties}> = ({children, url, style}) => (
  <div
    style={{
      position: 'absolute',
      left: (W - BW) / 2,
      top: (H - BH) / 2 + 12,
      width: BW,
      height: BH,
      borderRadius: 10,
      overflow: 'hidden',
      background: '#fff',
      boxShadow: '0 30px 70px -30px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,0,0,0.08)',
      ...style,
    }}
  >
    <div style={{height: BAR, background: '#F4F4F4', borderBottom: '1px solid #E4E4E4', display: 'flex', alignItems: 'center', padding: '0 14px', gap: 7}}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <span key={c} style={{width: 11, height: 11, borderRadius: '50%', background: c}} />
      ))}
      <span style={{margin: '0 auto', fontFamily: 'TASA Orbiter', fontSize: 12, color: '#7A7A7A', background: '#E9E9E9', padding: '3px 70px', borderRadius: 6}}>
        {url}
      </span>
    </div>
    <div style={{position: 'relative', height: BH - BAR, overflow: 'hidden'}}>{children}</div>
  </div>
);

// a long page image at browser width, scrolled by `y` (page px at that width)
const Page: React.FC<{src: string; y: number; style?: React.CSSProperties}> = ({src, y, style}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: -y, width: BW, ...style}} />
);

// full-bleed still with a slow push-in
const Push: React.FC<{src: string; dur: number; from?: number; to?: number; origin?: string}> = ({src, dur, from = 1.04, to = 1.12, origin = 'center'}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [from, to]);
  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: origin}} />
    </AbsoluteFill>
  );
};

// ---- scenes -------------------------------------------------------------

// 1. the wordmark splits apart over the Style & Substance photo
const Open: React.FC = () => {
  const f = useCurrentFrame();
  const spread = interpolate(f, [0, 34], [0, 0.42], {easing: easeInOut, extrapolateRight: 'clamp'});
  const blur = interpolate(f, [0, 34], [26, 12], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#222'}}>
      <Img
        src={staticFile('eloquii/home.png')}
        style={{position: 'absolute', left: 0, top: -60, width: '100%', filter: `blur(${blur}px) brightness(0.72)`, transform: `scale(${1.25 - f * 0.002})`, transformOrigin: 'center top'}}
      />
      <Wordmark spread={spread} scale={0.62} />
    </AbsoluteFill>
  );
};

// 2. shop the site: scroll home, click a look, land on the outfit, add it, cart
const Shop: React.FC = () => {
  const f = useCurrentFrame(); // 0..140
  const enter = prog(f, 0, 16);
  const homeY = interpolate(f, [8, 52], [0, 1350], {easing: easeInOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const toPremier = prog(f, 60, 14, easeInOut);
  const premierY = interpolate(f, [76, 100], [0, 230], {easing: easeInOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const toCart = prog(f, 112, 14, easeInOut);
  const exit = prog(f, 130, 10, easeInOut);
  const c = path(f, [
    [0, 820, 640],
    [40, 700, 460],
    [56, 520, 380],
    [80, 640, 520],
    [104, 640, 588],
    [140, 900, 300],
  ]);
  const down = (f >= 57 && f <= 60) || (f >= 107 && f <= 110);
  return (
    <AbsoluteFill style={{background: FIELD}}>
      <Browser
        url="eloquii.com"
        style={{transform: `translateY(${(1 - enter) * 60}px) translateX(${-exit * 1400}px)`, opacity: enter}}
      >
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${-toPremier * 100}%)`}}>
          <Page src="eloquii/home.png" y={homeY} />
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - toPremier) * 100 - toCart * 100}%)`}}>
          <Page src="eloquii/premier.jpg" y={premierY} />
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - toCart) * 100}%)`}}>
          <Page src="eloquii/cart.png" y={0} />
        </div>
      </Browser>
      {f < 130 && <Cursor x={(W - BW) / 2 + c.x} y={(H - BH) / 2 + 12 + c.y} down={down} />}
    </AbsoluteFill>
  );
};

// 3. emails slide past in opposite directions on gray
const Emails: React.FC = () => {
  const f = useCurrentFrame(); // 0..44
  const inX = interpolate(f, [0, 12], [W, 0], {easing: easeOut, extrapolateRight: 'clamp'});
  const outX = interpolate(f, [34, 44], [0, -W], {easing: easeInOut, extrapolateLeft: 'clamp'});
  const cols: Array<[string, number]> = [
    ['eloquii/email80.jpg', 1],
    ['eloquii/emailcoat.jpg', -1],
    ['eloquii/email19.jpg', 1],
  ];
  const colW = 300;
  return (
    <AbsoluteFill style={{background: FIELD, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${inX + outX}px)`}}>
        {cols.map(([src, dir], i) => {
          const travel = dir > 0 ? interpolate(f, [0, 44], [40, -420]) : interpolate(f, [0, 44], [-460, -20]);
          return (
            <Img
              key={src}
              src={staticFile(src)}
              style={{position: 'absolute', left: W / 2 - (colW * 3 + 48) / 2 + i * (colW + 24), top: travel, width: colW, borderRadius: 6}}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 3b. the designer collaborations: Jason Wu scrolls, Draper James slides in
const Collabs: React.FC = () => {
  const f = useCurrentFrame(); // 0..36
  const enter = interpolate(f, [0, 10], [W, 0], {easing: easeOut, extrapolateRight: 'clamp'});
  const jwY = interpolate(f, [4, 22], [0, 520], {easing: easeInOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const swap = prog(f, 20, 12, easeInOut);
  return (
    <AbsoluteFill style={{background: FIELD}}>
      <Browser url="eloquii.com" style={{transform: `translateX(${enter}px)`}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${-swap * 100}%)`}}>
          <Page src="eloquii/jasonwu.jpg" y={jwY} />
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - swap) * 100}%)`}}>
          <Page src="eloquii/draper.jpg" y={0} />
        </div>
      </Browser>
    </AbsoluteFill>
  );
};

// 4. the wordmark comes back together on the gray field, the same gray as the rest of the reel
// and the homepage tile (Carlos: the white here read as a different gray). The loop restarts after it.
const Close: React.FC = () => {
  const f = useCurrentFrame(); // 0..40
  const spread = interpolate(f, [0, 26], [0.5, 0], {easing: easeOut, extrapolateRight: 'clamp'});
  const o = prog(f, 0, 10);
  return (
    <AbsoluteFill style={{background: FIELD}}>
      <Wordmark spread={spread} scale={0.62} color="black" opacity={o} />
    </AbsoluteFill>
  );
};

export const EloquiiReel: React.FC = () => (
  <AbsoluteFill style={{background: FIELD, fontFamily: 'TASA Orbiter'}}>
    <FontFaces />
    <Sequence from={0} durationInFrames={40}><Open /></Sequence>
    <Sequence from={40} durationInFrames={140}><Shop /></Sequence>
    <Sequence from={180} durationInFrames={30}><Push src="eloquii/e_5.jpg" dur={30} /></Sequence>
    <Sequence from={210} durationInFrames={26}><Push src="eloquii/e_6.jpg" dur={26} from={1.1} to={1.02} /></Sequence>
    <Sequence from={236} durationInFrames={44}><Emails /></Sequence>
    <Sequence from={280} durationInFrames={36}><Collabs /></Sequence>
    <Sequence from={316} durationInFrames={34}><Push src="eloquii/e_8.jpg" dur={34} /></Sequence>
    <Sequence from={350} durationInFrames={30}><Push src="eloquii/e_7.jpg" dur={30} from={1.02} to={1.1} origin="left center" /></Sequence>
    <Sequence from={380} durationInFrames={30}><Push src="eloquii/e_1.jpg" dur={30} /></Sequence>
    <Sequence from={410} durationInFrames={40}><Close /></Sequence>
  </AbsoluteFill>
);
