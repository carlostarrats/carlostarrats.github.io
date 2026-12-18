import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Chrome, Cursor, CHROME, FIELD, K, PH, WH, WW, WX, WY} from './BrowserReel';
import {easeInOut, easeOut, prog} from './shared';

// AdaptiveShop walkthrough v3, built from stills (public/adaptiveshop/stills/). The v2 recording
// only updated about 10 times a second, so its scrolls stuttered; here Remotion does all motion.
// Signed-in pages were captured with the account email replaced on screen ("Account").
// Dashboard -> Inventory tab (scroll down and back up) -> Adaptive Link Performance tab -> own shop
// -> Edit Shop (the sheet slides in over a 50% black overlay) -> Header Layout -> demo shops Luna
// Knits, Glow Essentials, Elan Studio (smooth scrolls) -> fade back to the dashboard (loop).
// See docs/portfolio-asset-pipeline.md, "AdaptiveShop reel v3".

const img = (n: string) => staticFile(`adaptiveshop-hd/stills/${n}.png`);
const o = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut} as const;

// Scenes: a page image, when it appears (crossfade length), and its scroll keyframes [frame, y].
type Scene = {img: string; at: number; fade: number; scroll?: Array<[number, number]>};
const scenes: Scene[] = [
  {img: 'dashboard', at: 0, fade: 0},
  {img: 'inventory', at: 34, fade: 5, scroll: [[44, 0], [98, 1000], [110, 1000], [138, 0]]},
  {img: 'link', at: 158, fade: 5, scroll: [[166, 0], [198, 420]]},
  {img: 'shop', at: 222, fade: 8},
  {img: 'luna', at: 330, fade: 8, scroll: [[338, 0], [392, 1300]]},
  {img: 'glow', at: 404, fade: 8, scroll: [[412, 0], [456, 900]]},
  {img: 'elan', at: 466, fade: 8, scroll: [[474, 0], [518, 900]]},
];
export const ADAPTIVESHOP_FRAMES = 540;
const LOOP = 10; // fade back to the dashboard top (frame 0)

// Edit Shop sheet: 672 wide at x 768, slides in from the right over a black overlay at 50%.
const SHEET_IN = 252;
const SHEET_DUR = 15;
const SHEET_B = 297; // Header Layout expanded

const clicks = [30, 154, 250, 294];
const REST: [number, number] = [1000, 600];
const keys: Array<[number, number, number]> = [
  [0, ...REST],
  [8, ...REST],
  [26, 437, 107], // Inventory tab
  [40, 437, 107],
  [60, 1000, 560],
  [132, 1000, 560],
  [150, 890, 107], // Adaptive Link Performance tab
  [164, 890, 107],
  [190, 1000, 560],
  [226, 1000, 560],
  [246, 1331, 29], // Edit Shop
  [256, 1331, 29],
  [290, 1100, 529], // Header Layout
  [306, 1100, 529],
  [336, ...REST],
];

const scrollOf = (s: Scene, f: number) =>
  s.scroll ? interpolate(f, s.scroll.map((k) => k[0]), s.scroll.map((k) => k[1]), o) : 0;

const Page: React.FC<{s: Scene; f: number; opacity: number}> = ({s, f, opacity}) => (
  <Img src={img(s.img)} style={{position: 'absolute', left: 0, top: -scrollOf(s, f) * K, width: WW, opacity}} />
);

export const AdaptiveShopReel: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0;
  while (i + 1 < scenes.length && scenes[i + 1].at <= f) i++;
  const cur = scenes[i];
  const fade = cur.fade ? prog(f, cur.at, cur.fade) : 1;
  const prev = i > 0 && fade < 1 ? scenes[i - 1] : null;

  const sheet = cur.img === 'shop' || (prev && prev.img === 'shop') ? prog(f, SHEET_IN, SHEET_DUR, easeOut) : 0;
  const sheetB = prog(f, SHEET_B, 4);
  const loop = prog(f, ADAPTIVESHOP_FRAMES - LOOP, LOOP);

  const fr = keys.map((k) => k[0]);
  const cx = interpolate(f, fr, keys.map((k) => k[1]), o) * K;
  const cy = interpolate(f, fr, keys.map((k) => k[2]), o) * K;
  const down = clicks.some((k) => f >= k && f < k + 4);

  const shopLayer = (opacity: number) => (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <Img src={img('shop')} style={{position: 'absolute', left: 0, top: 0, width: WW}} />
      {sheet > 0 && (
        <>
          <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.5 * sheet})`}} />
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: (768 + 672 * (1 - sheet)) * K,
              width: 672 * K,
              height: PH,
              boxShadow: '-10px 0 30px rgba(0,0,0,0.12)',
            }}
          >
            <Img src={img('panel_a')} style={{position: 'absolute', inset: 0, width: 672 * K}} />
            {sheetB > 0 && <Img src={img('panel_b')} style={{position: 'absolute', inset: 0, width: 672 * K, opacity: sheetB}} />}
          </div>
        </>
      )}
    </div>
  );

  const layer = (s: Scene, opacity: number) =>
    s.img === 'shop' ? <React.Fragment key={s.img}>{shopLayer(opacity)}</React.Fragment> : <Page key={s.img} s={s} f={f} opacity={opacity} />;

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
        <Chrome url="adaptiveshop.ai" />
        <div style={{position: 'absolute', left: 0, top: CHROME, width: WW, height: PH, overflow: 'hidden', background: '#fff'}}>
          {prev && layer(prev, 1)}
          {layer(cur, fade)}
          {loop > 0 && <Page s={scenes[0]} f={0} opacity={loop} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: WX, top: WY + CHROME}}>
        <Cursor x={cx} y={cy} down={down} />
      </div>
    </AbsoluteFill>
  );
};
