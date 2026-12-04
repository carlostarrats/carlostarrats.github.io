import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut, prog} from './shared';

// A desktop walkthrough: clips of a 1440 x 900 browser recording played one after another inside
// a drawn light browser window on the gray field, with a drawn cursor and no text. Clips are
// pre-cut and sped up with ffmpeg (30 fps). Used by the AdaptiveShop and RankBee reels.
// See docs/portfolio-asset-pipeline.md.

export const BR_W = 1376;
export const BR_H = 852;
export const FIELD = '#F0F0F0';
export const WW = 1120; // page drawn 1120 wide
export const K = WW / 1440; // recording px -> composition px
export const PH = Math.round(900 * K); // 700
export const CHROME = 40;
export const WH = CHROME + PH;
export const WX = (BR_W - WW) / 2;
export const WY = (BR_H - WH) / 2;
const X = 6; // crossfade between clips
const LOOP = 10; // last frames fade back to the first frame of clip 1

export type Key = [number, number, number]; // [frame, x, y] in recording px
export type Zoom = [number, number, number, number, number]; // [start, end, scale, originX, originY]

export const clipStarts = (lens: number[]) => {
  const s: number[] = [];
  lens.forEach((l, i) => s.push(i === 0 ? 0 : s[i - 1] + lens[i - 1] - X));
  return s;
};
export const reelFrames = (lens: number[]) => {
  const s = clipStarts(lens);
  return s[s.length - 1] + lens[lens.length - 1];
};

// macOS arrow cursor (as in the Eloquii and Lineform reels); its tip is at (3, 2).
export const Cursor: React.FC<{x: number; y: number; down: boolean}> = ({x, y, down}) => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 26 26"
    style={{position: 'absolute', left: x - 3, top: y - 2, transform: `scale(${down ? 0.86 : 1})`, transformOrigin: '3px 2px'}}
  >
    <path d="M3 2 L3 21 L8 16.5 L11.5 24 L14.5 22.6 L11 15.4 L17.5 15.4 Z" fill="#000" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const Chrome: React.FC<{url: string}> = ({url}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: CHROME, background: '#F6F6F6', borderBottom: '1px solid rgba(0,0,0,0.08)'}}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c, i) => (
      <div key={c} style={{position: 'absolute', left: 16 + i * 20, top: 14, width: 12, height: 12, borderRadius: 6, background: c}} />
    ))}
    <div
      style={{
        position: 'absolute',
        left: (WW - 340) / 2,
        top: 7,
        width: 340,
        height: 26,
        borderRadius: 8,
        background: '#fff',
        boxShadow: '0 0 0 1px rgba(0,0,0,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
        fontSize: 13,
        color: '#555',
      }}
    >
      <svg width="10" height="12" viewBox="0 0 10 12">
        <rect x="1" y="5" width="8" height="6.5" rx="1.5" fill="#888" />
        <path d="M2.8 5 V3.6 a2.2 2.2 0 0 1 4.4 0 V5" fill="none" stroke="#888" strokeWidth="1.3" />
      </svg>
      {url}
    </div>
  </div>
);

export const BrowserReel: React.FC<{
  dir: string;
  lens: number[];
  url: string;
  keys: Key[];
  clicks: number[];
  zooms?: Zoom[];
}> = ({dir, lens, url, keys, clicks, zooms = []}) => {
  const f = useCurrentFrame();
  const starts = clipStarts(lens);
  const total = reelFrames(lens);
  let i = 0;
  while (i + 1 < starts.length && starts[i + 1] <= f) i++;
  const fadeIn = i > 0 ? prog(f, starts[i], X) : 1;
  const loopIn = prog(f, total - LOOP, LOOP);

  const o = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut} as const;
  const fr = keys.map((k) => k[0]);
  const cx0 = interpolate(f, fr, keys.map((k) => k[1]), o);
  const cy0 = interpolate(f, fr, keys.map((k) => k[2]), o);
  const down = clicks.some((k) => f >= k && f < k + 4);

  let z = {s: 1, ox: 0, oy: 0};
  for (const [a, b, s, ox, oy] of zooms) {
    if (f >= a && f <= b + 20) {
      const k = f <= b ? prog(f, a, 20, easeInOut) : 1 - prog(f, b, 20, easeInOut);
      z = {s: 1 + (s - 1) * k, ox, oy};
    }
  }
  const cx = (z.ox + (cx0 - z.ox) * z.s) * K;
  const cy = (z.oy + (cy0 - z.oy) * z.s) * K;

  const clip = (j: number, frame: number) => (
    <Freeze frame={frame}>
      <OffthreadVideo muted src={staticFile(`${dir}/s${j + 1}.mp4`)} style={{position: 'absolute', inset: 0, width: WW, height: PH}} />
    </Freeze>
  );
  const at = (j: number) => Math.max(0, Math.min(f - starts[j], lens[j] - 1));

  return (
    <AbsoluteFill style={{background: FIELD}}>
      <div
        style={{
          position: 'absolute',
          left: WX,
          top: WY,
          width: WW,
          height: WH,
          borderRadius: 12,
          overflow: 'hidden',
          background: '#fff',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.08), 0 30px 60px -24px rgba(0,0,0,0.28)',
        }}
      >
        <Chrome url={url} />
        <div style={{position: 'absolute', left: 0, top: CHROME, width: WW, height: PH, overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${z.s})`, transformOrigin: `${z.ox * K}px ${z.oy * K}px`}}>
            {i > 0 && fadeIn < 1 && clip(i - 1, at(i - 1))}
            <div style={{position: 'absolute', inset: 0, opacity: fadeIn}}>{clip(i, at(i))}</div>
          </div>
          {loopIn > 0 && <div style={{position: 'absolute', inset: 0, opacity: loopIn}}>{clip(0, 0)}</div>}
        </div>
      </div>
      <div style={{position: 'absolute', left: WX, top: WY + CHROME}}>
        <Cursor x={cx} y={cy} down={down} />
      </div>
    </AbsoluteFill>
  );
};
