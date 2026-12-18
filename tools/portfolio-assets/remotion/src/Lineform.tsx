import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {easeInOut, prog} from './shared';

// Lineform walkthrough v3: a finished note in Write on the white Original theme, Read, the themes
// card switching to Calm, then the AI drawer in Write, ending in Read. The real Mac window (Files
// sidebar on a demo "Notes" folder) centered on the gray field, a drawn cursor, no text. Every
// picture of the window is a real still from the app (`screencapture -l<window> -o`, which leaves
// out the real pointer and the shadow). See docs/portfolio-asset-pipeline.md, "Lineform reel".

export const LINEFORM_FRAMES = 720;
const W = 1376;
const H = 852;
const FIELD = '#F0F0F0';

// Window: the app's own 1360 x 840 point frame, drawn 1120 wide.
const WW = 1120;
const WH = Math.round((WW * 1680) / 2720);
const WX = (W - WW) / 2;
const WY = (H - WH) / 2;
const K = WW / 1360; // app points -> composition px

type Shot = {at: number; img: string; fade: number};
const shots: Shot[] = [
  {at: 0, img: 'start', fade: 0}, // Write, Original theme
  {at: 44, img: 'read', fade: 4},
  {at: 84, img: 'o1', fade: 0}, // themes card slides in
  {at: 87, img: 'o2', fade: 0},
  {at: 90, img: 'o3', fade: 0},
  {at: 93, img: 'panel', fade: 0},
  {at: 116, img: 'calm', fade: 6}, // Calm
  {at: 164, img: 'c1', fade: 0}, // card slides out
  {at: 167, img: 'c2', fade: 0},
  {at: 170, img: 'closed', fade: 0},
  {at: 194, img: 'write', fade: 4},
  {at: 242, img: 'sel', fade: 3}, // selection done, toolbar up
  {at: 264, img: 'drawer', fade: 5}, // AI drawer opens
];
for (let i = 0; i < 6; i++) shots.push({at: 300 + i * 5, img: `p${i}`, fade: 0}); // request typed
shots.push(
  {at: 332, img: 'typed', fade: 0},
  {at: 356, img: 'card', fade: 6}, // "Warmer how?"
  {at: 404, img: 'chip', fade: 3},
  {at: 430, img: 'applied', fade: 5},
  {at: 460, img: 'sent', fade: 4}, // working dots
  {at: 492, img: 'sugg', fade: 8}, // the suggestion, as a tracked change
  {at: 602, img: 'accepted', fade: 6},
  {at: 638, img: 'readEnd', fade: 5},
  {at: 692, img: 'start', fade: 14}, // back to the start: seamless loop
);

// Selection drag: the line runs x 402 -> 862 at y 547 (app points, Calm theme).
const SEL = {x0: 402, x1: 862, y: 547, from: 220, to: 238};
const SEL_SHOT = 242;

// Zooms: [start, end, scale, originX, originY] in app points; in over 20 frames, out over 20.
const zooms: Array<[number, number, number, number, number]> = [
  [350, 434, 1.6, 1345, 790], // the options card
  [498, 562, 1.25, 1360, 0], // the suggestion; origin at the top-right corner (no edge pulls away); 1.25 pushes the sidebar out
];
const zoomAt = (f: number) => {
  for (const [a, b, s, ox, oy] of zooms) {
    if (f >= a && f <= b + 20) {
      const k = f <= b ? prog(f, a, 20, easeInOut) : 1 - prog(f, b, 20, easeInOut);
      return {s: 1 + (s - 1) * k, ox, oy};
    }
  }
  return {s: 1, ox: 0, oy: 0};
};

// Cursor keyframes in app points: [frame, x, y]
const REST: [number, number] = [760, 600];
const keys: Array<[number, number, number]> = [
  [0, ...REST],
  [28, ...REST],
  [40, 812, 26], // Read
  [52, 812, 26],
  [78, 964, 26], // Aa: themes card
  [90, 964, 26],
  [110, 1197, 264], // Calm
  [126, 1197, 264],
  [156, 1325, 79], // close the card
  [168, 1325, 79],
  [188, 732, 26], // Write
  [200, 732, 26],
  [216, SEL.x0, SEL.y], // start of the line
  [SEL.from, SEL.x0, SEL.y],
  [SEL.to, SEL.x1, SEL.y], // drag to the end
  [244, SEL.x1, SEL.y],
  [258, 668, 496], // AI button on the selection toolbar
  [270, 668, 496],
  [292, 1160, 809], // AI input
  [338, 1160, 809],
  [352, 1129, 811], // "warmer"
  [380, 1129, 811],
  [398, 1255, 609], // chip: use "you" and "we"
  [412, 1255, 609],
  [426, 1097, 752], // Apply
  [446, 1097, 752],
  [456, 1328, 811], // send
  [584, 1328, 811],
  [598, 1094, 771], // Accept
  [614, 1094, 771],
  [632, 650, 24], // Read (toolbar shifted by the drawer)
  [660, 650, 24],
  [690, ...REST],
];
const clicks = [42, 82, 114, 162, 192, 260, 294, 354, 402, 428, 458, 600, 636];
const dragDown = [SEL.from, SEL.to];

const cursorAt = (f: number) => {
  const fr = keys.map((k) => k[0]);
  const o = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut} as const;
  return {x: interpolate(f, fr, keys.map((k) => k[1]), o), y: interpolate(f, fr, keys.map((k) => k[2]), o)};
};

// macOS arrow cursor (as in the Eloquii reel); its tip is at (3, 2).
const Cursor: React.FC<{x: number; y: number; down: boolean}> = ({x, y, down}) => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 26 26"
    style={{position: 'absolute', left: x - 3, top: y - 2, transform: `scale(${down ? 0.86 : 1})`, transformOrigin: '3px 2px'}}
  >
    <path d="M3 2 L3 21 L8 16.5 L11.5 24 L14.5 22.6 L11 15.4 L17.5 15.4 Z" fill="#000" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

const Still: React.FC<{img: string; opacity?: number; clip?: string}> = ({img, opacity = 1, clip}) => (
  <Img
    src={staticFile(`lineform-hd/${img}.png`)}
    style={{position: 'absolute', inset: 0, width: WW, height: WH, opacity, clipPath: clip}}
  />
);

export const LineformReel: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0;
  while (i + 1 < shots.length && shots[i + 1].at <= f) i++;
  const cur = shots[i];
  const prev = i > 0 ? shots[i - 1] : null;
  const o = cur.fade ? prog(f, cur.at, cur.fade) : 1;
  const c = cursorAt(f);
  const z = zoomAt(f);

  // While dragging, the selection grows with the cursor: the line band of the selected still,
  // revealed up to the cursor.
  const dragging = f >= SEL.from && f < SEL_SHOT;
  const selClip = dragging
    ? `inset(${(SEL.y - 14) * K}px ${WW - c.x * K}px ${WH - (SEL.y + 14) * K}px ${(SEL.x0 - 6) * K}px)`
    : undefined;

  // Cursor drawn unscaled, at its zoomed position.
  const cx = (z.ox + (c.x - z.ox) * z.s) * K;
  const cy = (z.oy + (c.y - z.oy) * z.s) * K;
  const down = clicks.some((k) => f >= k && f < k + 4) || (f >= dragDown[0] && f < dragDown[1]);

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
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${z.s})`,
            transformOrigin: `${z.ox * K}px ${z.oy * K}px`,
          }}
        >
          {prev && o < 1 && <Still img={prev.img} />}
          <Still img={cur.img} opacity={o} />
          {dragging && <Still img="sel" clip={selClip} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: WX, top: WY}}>
        <Cursor x={cx} y={cy} down={down} />
      </div>
    </AbsoluteFill>
  );
};
