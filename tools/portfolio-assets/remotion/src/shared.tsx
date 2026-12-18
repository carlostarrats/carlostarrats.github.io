import React from 'react';
import {Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';

// TASA Orbiter, the portfolio's own font, self-hosted from public/fonts.
export const FontFaces: React.FC = () => (
  <style>{`
    @font-face { font-family: 'TASA Orbiter'; src: url(${staticFile('fonts/TASAOrbiter-Regular.ttf')}); font-weight: 400; }
    @font-face { font-family: 'TASA Orbiter'; src: url(${staticFile('fonts/TASAOrbiter-Medium.ttf')}); font-weight: 500; }
    @font-face { font-family: 'TASA Orbiter'; src: url(${staticFile('fonts/TASAOrbiter-Semibold.ttf')}); font-weight: 600; }
  `}</style>
);

// Curves (Emil Kowalski): ease-out for things arriving, ease-in-out for things
// moving on screen, never ease-in for an entrance.
export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);
export const easeInOut = Easing.bezier(0.77, 0, 0.175, 1);

export const prog = (frame: number, start: number, dur: number, ease = easeOut) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

// An iPhone drawn in code: thick black bezel, dynamic island. The screen is
// whatever children are passed, sized `screenW` x `screenW * 2.1733`.
export const Phone: React.FC<{
  screenW: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({screenW, children, style}) => {
  const screenH = Math.round(screenW * (1304 / 600));
  const bezel = Math.round(screenW * 0.045);
  const r = Math.round(screenW * 0.16);
  return (
    <div
      style={{
        position: 'absolute',
        width: screenW + bezel * 2,
        height: screenH + bezel * 2,
        padding: bezel,
        borderRadius: r + bezel,
        background: '#0B0B0B',
        boxShadow: '0 40px 80px -30px rgba(0,0,0,0.45), inset 0 0 0 2px #2A2A2A',
        boxSizing: 'border-box',
        // Own compositing layer: without it Chrome clips the blurred shadow's left side when the
        // phone is transformed, leaving a hard vertical line on the gray field.
        willChange: 'transform',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: screenW,
          height: screenH,
          borderRadius: r,
          overflow: 'hidden',
          background: '#000',
        }}
      >
        {children}
        <div
          style={{
            position: 'absolute',
            top: screenW * 0.028,
            left: '50%',
            width: screenW * 0.31,
            height: screenW * 0.09,
            marginLeft: -(screenW * 0.155),
            borderRadius: 999,
            background: '#000',
          }}
        />
      </div>
    </div>
  );
};

// A finger tap: a soft dot that presses in and rings out. x/y in screen px.
export const Tap: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const f = useCurrentFrame();
  if (f < at - 8 || f > at + 18) return null;
  const appear = prog(f, at - 8, 8);
  const press = interpolate(f, [at - 2, at + 2, at + 8], [1, 0.82, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const out = 1 - prog(f, at + 8, 10);
  const ring = prog(f, at, 16);
  return (
    <>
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
          transform: `scale(${press})`,
          zIndex: 50,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 26,
          top: y - 26,
          width: 52,
          height: 52,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.7)',
          opacity: (1 - ring) * (f >= at ? 1 : 0),
          transform: `scale(${1 + ring * 0.9})`,
          zIndex: 50,
        }}
      />
    </>
  );
};

// A short caption that rises in and fades out: one line per beat.
export const Beat: React.FC<{
  from: number;
  to: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({from, to, children, style}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const inP = prog(f, from, 14);
  const outP = prog(f, to - 8, 8);
  return (
    <div
      style={{
        position: 'absolute',
        opacity: inP * (1 - outP),
        transform: `translateY(${(1 - inP) * 14 - outP * 6}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
