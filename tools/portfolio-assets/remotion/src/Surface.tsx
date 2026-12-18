import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Beat, FontFaces, Phone, Tap, easeInOut, easeOut, prog} from './shared';

// Surface Camera, v3 (2026-12-03). Walkthrough style, same template as Control.
// Lines agreed with Carlos before rendering (see docs/portfolio-asset-pipeline.md):
// creativity first, not features. Light leaks, selective blur, slow shutter, editing.
// Scene photo: 6129368.jpg from Carlos's LUZ folder, cropped 3:4, fed to the
// Simulator with -simulatorSceneImage palm.jpg (Chroma 100 film).
//
// Footage is the real app (Simulator takes, scripts in tools/portfolio-assets/,
// constant-30fps copies at 600x1304). Two things are drawn because they cannot be
// filmed: the slow-shutter result (the Simulator scene is a still and the shutter
// opens the paywall), and the color photo in the editor (imported photos open with
// the first film, Selenium, so the real editor shows black and white; the real
// editor UI stays, and grain + warmth are drawn in step with its real ruler drags).

const FIELD = '#F0F0F0';
const W = 1376;
const H = 722; // the Surface tile height in the mockup
const SW = 280; // phone screen width
const SH = SW * (1304 / 600);
const S = SW / 600; // capture px -> screen px
const P = SW / 402; // Simulator points -> screen px (axe coordinates are points)

type Seg = {src: string; from: number; to: number; rate: number};
const len = (s: Seg) => Math.round(((s.to - s.from) / s.rate) * 30);
// frame inside a segment where something at video time `v` happens
const fr = (s: Seg, v: number) => Math.round(((v - s.from) / s.rate) * 30);

const Clip: React.FC<{seg: Seg}> = ({seg}) => (
  <OffthreadVideo
    src={staticFile(seg.src)}
    startFrom={Math.round(seg.from * 30)}
    playbackRate={seg.rate}
    muted
    style={{width: SW, height: SH, display: 'block'}}
  />
);

// tap at Simulator point (x, y), at video time v
const T: React.FC<{seg: Seg; v: number; x: number; y: number}> = ({seg, v, x, y}) => (
  <Tap x={x * P} y={y * P} at={fr(seg, v)} />
);

// a finger that presses, slides a -> b over the 0.9s axe swipe, and lifts
const Drag: React.FC<{seg: Seg; v: number; a: [number, number]; b: [number, number]; dur?: number}> = ({seg, v, a, b, dur = 0.9}) => {
  const f = useCurrentFrame();
  const start = fr(seg, v);
  const d = Math.round((dur / seg.rate) * 30);
  if (f < start - 8 || f > start + d + 10) return null;
  const appear = prog(f, start - 8, 8);
  const out = 1 - prog(f, start + d, 10);
  const t = interpolate(f, [start, start + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
  const x = (a[0] + (b[0] - a[0]) * t) * P;
  const y = (a[1] + (b[1] - a[1]) * t) * P;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 26,
        top: y - 26,
        width: 52,
        height: 52,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.55)',
        border: '2px solid rgba(255,255,255,0.9)',
        opacity: appear * out,
        transform: `scale(${f >= start && f <= start + d ? 0.86 : 1})`,
        zIndex: 50,
      }}
    />
  );
};

// film grain: SVG noise, a new seed every frame
const Grain: React.FC<{amount: number}> = ({amount}) => {
  const f = useCurrentFrame();
  if (amount <= 0) return null;
  const seed = Math.floor(random(`g${f}`) * 1000);
  return (
    <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: amount * 0.55, mixBlendMode: 'overlay'}}>
      <filter id={`n${f}`}>
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#n${f})`} />
    </svg>
  );
};

// ---- segments (video seconds; lag from log to on-screen response is 1.52-1.57s) ----
const OPEN: Seg = {src: 'surface-hd/slow.mp4', from: 2.37, to: 4.04, rate: 1};
// light leak: overlay on, then the strongest Randomizer results. The Randomizer is random,
// so these were picked from the 2026-12-18 take: orange flare, green, red, pastel.
const LA: Seg = {src: 'surface-hd/leak.mp4', from: 2.13, to: 5.48, rate: 1.8};
const LB: Seg = {src: 'surface-hd/leak.mp4', from: 5.52, to: 7.12, rate: 1.8};
const LC: Seg = {src: 'surface-hd/leak.mp4', from: 11.29, to: 12.84, rate: 1.8};
const LD: Seg = {src: 'surface-hd/leak.mp4', from: 18.55, to: 20.15, rate: 1.8};
// selective blur: blur on, drag both band edges; then tilt, radial, plane
const BB: Seg = {src: 'surface-hd/blur.mp4', from: 12.9, to: 17.9, rate: 1.8};
const BM: Seg = {src: 'surface-hd/blur.mp4', from: 20.3, to: 25.0, rate: 2.0};
// slow shutter: arm it (real), press the shutter and smear the frame (drawn)
const SL: Seg = {src: 'surface-hd/slow.mp4', from: 5.62, to: 8.67, rate: 1.1};
// editor: grain, then warmth
const ED: Seg = {src: 'surface-hd/editor.mp4', from: 2.75, to: 10.95, rate: 2.0};
const CLOSE_LEN = 56;

const order = [OPEN, LA, LB, LC, LD, BB, BM, SL, ED];
const starts: number[] = [];
order.reduce((t, s) => (starts.push(t), t + len(s)), 0);
const [tOpen, tLA, tLB, tLC, tLD, tBB, tBM, tSL, tED] = starts;
const tClose = tED + len(ED);
export const SURFACE_FRAMES = tClose + CLOSE_LEN;

// slow shutter: the viewfinder smears sideways while the shutter stays open
const VF_TOP = 85 * S; // viewfinder starts 85 capture px down
const VF_H = 705 * S; // the part above its corner buttons
const SHUTTER_AT = 30; // frame in SL where the drawn shutter press lands
const LongExposure: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, SHUTTER_AT + 3, 26, easeOut);
  if (f < SHUTTER_AT + 3) return null;
  const n = 12;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: VF_TOP,
        width: SW,
        height: VF_H,
        overflow: 'hidden',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 82%, transparent 100%)',
        maskImage: 'linear-gradient(to bottom, #000 82%, transparent 100%)',
      }}
    >
      {Array.from({length: n}).map((_, i) => (
        <Img
          key={i}
          src={staticFile('surface-hd/vf-top.png')}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: SW,
            height: VF_H,
            opacity: i === 0 ? 1 : 1 / (i + 1),
            transform: `translate(${(i / (n - 1)) * 54 * p}px, ${(i / (n - 1)) * 5 * p}px)`,
            filter: `brightness(${1 + 0.12 * p})`,
          }}
        />
      ))}
    </div>
  );
};

// editor: the color photo over the real editor's photo area, grain then warmth
// editor photo preview: x 14, y 123, 374 x 499 points
const EditedPhoto: React.FC<{grain: number; warmth: number}> = ({grain, warmth}) => (
  <div style={{position: 'absolute', left: 14 * P, top: 123 * P, width: 374 * P, height: 499 * P, overflow: 'hidden'}}>
    <Img
      src={staticFile('surface-hd/photo.png')}
      style={{width: '100%', height: '100%', display: 'block', filter: `sepia(${warmth * 0.32}) saturate(${1 + warmth * 0.18})`}}
    />
    <div style={{position: 'absolute', inset: 0, background: '#ff9a3c', mixBlendMode: 'soft-light', opacity: warmth * 0.5}} />
    <Grain amount={grain} />
  </div>
);

const EditBeat: React.FC = () => {
  const f = useCurrentFrame();
  const grain = interpolate(f, [fr(ED, 6.33), fr(ED, 7.33)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const warmth = interpolate(f, [fr(ED, 9.57), fr(ED, 10.57)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <Clip seg={ED} />
      <EditedPhoto grain={grain} warmth={warmth} />
      <T seg={ED} v={3.97} x={381} y={698} />
      <T seg={ED} v={4.62} x={321} y={698} />
      <T seg={ED} v={5.27} x={321} y={698} />
      <Drag seg={ED} v={6.33} a={[120, 790]} b={[300, 790]} dur={1.0} />
      <T seg={ED} v={8.52} x={81} y={698} />
      <Drag seg={ED} v={9.57} a={[120, 790]} b={[280, 790]} dur={1.0} />
    </>
  );
};

export const SurfaceReel: React.FC = () => {
  const textStyle: React.CSSProperties = {
    position: 'absolute',
    left: 96,
    top: 316,
    width: 640,
    height: 120,
    fontSize: 44,
    lineHeight: '50px',
    letterSpacing: '-0.04em',
    color: '#151515',
  };
  return (
    <AbsoluteFill style={{background: FIELD, fontFamily: 'TASA Orbiter'}}>
      <FontFaces />
      <div style={textStyle}>
        <Beat from={4} to={tLA - 2}>A good exposure is just the start.</Beat>
        <Beat from={tLA} to={tBB - 2}>Add a light leak. Tap for another.</Beat>
        <Beat from={tBB} to={tSL - 2}>Blur everything but what matters.</Beat>
        <Beat from={tSL} to={tED - 2}>Slow the shutter. Keep the motion.</Beat>
        <Beat from={tED} to={tClose - 2}>Finish with grain and warmth.</Beat>
        <Beat from={tClose} to={SURFACE_FRAMES}>Less setup. More creativity.</Beat>
      </div>

      <Phone screenW={SW} style={{left: W - 300 - 26 - 250, top: (H - (SH + 2 * Math.round(SW * 0.045))) / 2}}>
        <Sequence from={tOpen} durationInFrames={len(OPEN)}>
          <Clip seg={OPEN} />
        </Sequence>
        <Sequence from={tLA} durationInFrames={len(LA)}>
          <Clip seg={LA} />
          <T seg={LA} v={2.50} x={68} y={730} />
          <T seg={LA} v={4.26} x={84} y={638} />
        </Sequence>
        <Sequence from={tLB} durationInFrames={len(LB)}>
          <Clip seg={LB} />
          <T seg={LB} v={5.71} x={84} y={638} />
        </Sequence>
        <Sequence from={tLC} durationInFrames={len(LC)}>
          <Clip seg={LC} />
          <T seg={LC} v={11.48} x={84} y={638} />
        </Sequence>
        <Sequence from={tLD} durationInFrames={len(LD)}>
          <Clip seg={LD} />
          <T seg={LD} v={18.74} x={84} y={638} />
        </Sequence>
        <Sequence from={tBB} durationInFrames={len(BB)}>
          <Clip seg={BB} />
          <T seg={BB} v={13.3} x={164} y={730} />
          <Drag seg={BB} v={14.89} a={[200, 442]} b={[200, 520]} />
          <Drag seg={BB} v={16.58} a={[200, 206]} b={[200, 300]} />
        </Sequence>
        <Sequence from={tBM} durationInFrames={len(BM)}>
          <Clip seg={BM} />
          <T seg={BM} v={20.51} x={39} y={298} />
          <T seg={BM} v={22.27} x={39} y={351} />
          <T seg={BM} v={24.03} x={39} y={403} />
        </Sequence>
        <Sequence from={tSL} durationInFrames={len(SL)}>
          <Clip seg={SL} />
          <T seg={SL} v={5.96} x={230} y={811} />
          <Tap x={304 * P} y={719 * P} at={SHUTTER_AT} />
          <LongExposure />
        </Sequence>
        <Sequence from={tED} durationInFrames={len(ED)}>
          <EditBeat />
        </Sequence>
        <Sequence from={tClose} durationInFrames={CLOSE_LEN}>
          <OffthreadVideo
            src={staticFile(ED.src)}
            startFrom={Math.round(10.9 * 30)}
            playbackRate={0.05}
            muted
            style={{width: SW, height: SH, display: 'block'}}
          />
          <EditedPhoto grain={1} warmth={1} />
        </Sequence>
      </Phone>
    </AbsoluteFill>
  );
};
