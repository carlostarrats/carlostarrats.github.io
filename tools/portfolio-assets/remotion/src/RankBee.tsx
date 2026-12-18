import React from 'react';
import {BrowserReel, Key, Zoom, reelFrames} from './BrowserReel';

// RankBee walkthrough: one take of the prototype (tools/portfolio-assets/rankbee_take.sh, real
// mouse clicks, version tabs cropped off), cut into two clips at 1.25x
// (public/rankbee/s1.mp4 = 0.5-14.4s, s2.mp4 = 18.62-28.0s). See docs/portfolio-asset-pipeline.md,
// "RankBee reel (Remotion walkthrough)".

const LENS = [333, 225];
export const RANKBEE_FRAMES = reelFrames(LENS); // 552

// Click frames: clip 1 f = (t - 0.5) * 24; clip 2 f = 327 + (t - 18.62) * 24 (t = take seconds).
const REST: [number, number] = [760, 560];
// Cursor pace matches the LoCA reel: each move takes about 14 + distance/110 frames (about 20 for
// 750px), lands 6 frames before its click and then holds. v1 stretched every move across the whole
// gap between clicks, so the cursor crawled (Carlos: "the mouse seems to move a lot slower").
const keys: Key[] = [
  [0, ...REST],
  [45, ...REST],
  [66, 40, 306], // Citations (click 72)
  [96, 40, 306],
  [120, 1184, 477], // Figma, in the Top Performers legend (clicks 151, 214), before the zoom at 122
  [246, 1184, 477],
  [270, 40, 436], // Competitors (click 276)
  [306, 40, 436],
  [321, 40, 501], // Content (click 327)
  [382, 40, 501],
  [400, 456, 355], // Cards (click 406)
  [463, 456, 355],
  [481, 40, 111], // Dashboard (click 487)
  [496, 40, 111],
  [518, ...REST],
];
const clicks = [72, 151, 214, 276, 327, 406, 487];

// The legend toggle is small: zoom on the chart's right side while Figma goes off and on.
const zooms: Zoom[] = [[122, 226, 1.6, 1440, 470]];

export const RankBeeReel: React.FC = () => (
  <BrowserReel dir="rankbee-hd" lens={LENS} url="rankbee.ai" keys={keys} clicks={clicks} zooms={zooms} />
);
