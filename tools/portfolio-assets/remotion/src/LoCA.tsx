import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Chrome, Cursor, CHROME, FIELD, K, PH, WH, WW, WX, WY} from './BrowserReel';
import {easeInOut, easeOut, prog} from './shared';

// LoCA reel, web only (Carlos: no brand pieces). v2: built from stills of the local app
// (run.py --fakepay), not a screen recording: the recording scrolled choppily and the cuts jumped
// back to the top. Home scrolls smoothly down to Featured artists, click Rina Patel (the artist
// the LoCA project page shows), click Summertime dreams, hover and click Add to cart, then click the LoCA logo back home (the loop). Same browser window, cursor and field as the
// AdaptiveShop and RankBee reels. See docs/portfolio-asset-pipeline.md, "LoCA reel".

export const LOCA_FRAMES = 282;
const img = (n: string) => staticFile(`loca-hd/${n}.png`);

// Home scroll (page px): hold, then ease from 0 to 1700, where the Featured artists row sits.
const SCROLL_FROM = 24;
const SCROLL_TO = 104;
const SCROLL_END = 1700;
// The app floats its nav once scrollY > 250 (app.js syncFloatingNav), animating in over 220ms
// (opacity 0 -> 1, translateY -12px -> 0). nav.png is that pill, cropped from a
// viewport capture at scrollY 1250 (plain page behind it), at x 727, y 16 (543 x 48), radius 14px.
const NAV_FLOAT = 250;

// Page changes (crossfade frames) and clicks.
const TO_ARTIST = 124;
const TO_ARTWORK = 172;
const HOVER = 208;
const HOME = 266; // the logo click lands back on the home page, which is frame 0
const clicks = [120, 168, 222, 262];

// Cursor keyframes in page px (viewport coordinates).
const REST: [number, number] = [1000, 620];
const LOGO: [number, number] = [238, 42]; // LoCA logo (170, 20, 136 x 45)
const keys: Array<[number, number, number]> = [
  [0, ...LOGO],
  [22, ...REST],
  [96, ...REST],
  [116, 310, 376], // Rina Patel card
  [126, 310, 376],
  [162, 300, 660], // Summertime dreams
  [174, 300, 660],
  [204, 1074, 432], // Add to cart
  [234, 1074, 432],
  [258, ...LOGO],
  [LOCA_FRAMES, ...LOGO],
];

const Page: React.FC<{n: string; y?: number; opacity?: number}> = ({n, y = 0, opacity = 1}) => (
  <Img src={img(n)} style={{position: 'absolute', left: 0, top: -y * K, width: WW, opacity}} />
);

const scrollAt = (t: number) =>
  interpolate(t, [SCROLL_FROM, SCROLL_TO], [0, SCROLL_END], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});

let FLOAT_AT = SCROLL_TO;
for (let t = SCROLL_FROM; t <= SCROLL_TO; t++) {
  if (scrollAt(t) > NAV_FLOAT) {
    FLOAT_AT = t;
    break;
  }
}

export const LoCAReel: React.FC = () => {
  const f = useCurrentFrame();
  const scroll = scrollAt(f);
  const nav = prog(f, FLOAT_AT, 7, easeOut);
  const artist = prog(f, TO_ARTIST, 5);
  const artwork = prog(f, TO_ARTWORK, 5);
  const hover = prog(f, HOVER, 3);
  const home = prog(f, HOME, 5);

  const o = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut} as const;
  const fr = keys.map((k) => k[0]);
  const cx = interpolate(f, fr, keys.map((k) => k[1]), o) * K;
  const cy = interpolate(f, fr, keys.map((k) => k[2]), o) * K;
  const down = clicks.some((k) => f >= k && f < k + 4);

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
        <Chrome url="loca.art" />
        <div style={{position: 'absolute', left: 0, top: CHROME, width: WW, height: PH, overflow: 'hidden', background: '#fff'}}>
          {f < TO_ARTIST + 5 && (
            <>
              <Page n="home" y={scroll} />
              {nav > 0 && (
                <Img
                  src={img('nav')}
                  style={{
                    position: 'absolute',
                    left: 727.5 * K,
                    top: (16 - 12 * (1 - nav)) * K,
                    width: 543 * K,
                    height: 48 * K,
                    opacity: nav,
                    borderRadius: 14 * K,
                    boxShadow: '0 9px 23px rgba(0,0,0,0.10)',
                  }}
                />
              )}
            </>
          )}
          {f >= TO_ARTIST && f < TO_ARTWORK + 5 && <Page n="rina" opacity={artist} />}
          {f >= TO_ARTWORK && f < HOVER + 3 && <Page n="summertime" opacity={artwork} />}
          {f >= HOVER && <Page n="summertime_hover" opacity={hover} />}
          {f >= HOME && <Page n="home" opacity={home} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: WX, top: WY + CHROME}}>
        <Cursor x={cx} y={cy} down={down} />
      </div>
    </AbsoluteFill>
  );
};
