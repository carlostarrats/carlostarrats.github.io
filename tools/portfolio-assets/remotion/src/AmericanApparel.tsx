import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {easeOut, prog} from './shared';

// American Apparel brand reel (Eloquii brand style, no text, no browser beat): Carlos's own
// posters and catalogs. Posters come from his gallery site (aa-steel-phi.vercel.app/images/full/),
// catalogs (aa_1/4/8/9) from git 57443699:brand/images. See docs/portfolio-asset-pipeline.md,
// "American Apparel reel".

const W = 1376;
const H = 780;
const FIELD = '#F0F0F0';
export const AA_FRAMES = 420;

const src = (n: string) => staticFile(`aa/${n}.jpg`);
const SHADOW = '0 0 0 1px rgba(0,0,0,0.06), 0 24px 50px -22px rgba(0,0,0,0.3)';

// One poster centered on the gray field, a slow push-in.
const Poster: React.FC<{n: string; dur: number; from?: number; to?: number}> = ({n, dur, from = 1, to = 1.035}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [from, to]);
  return (
    <AbsoluteFill style={{background: FIELD, alignItems: 'center', justifyContent: 'center'}}>
      <Img src={src(n)} style={{height: 680, boxShadow: SHADOW, transform: `scale(${s})`}} />
    </AbsoluteFill>
  );
};

// Quick cuts: one poster every `each` frames.
const Cuts: React.FC<{list: string[]; each: number}> = ({list, each}) => (
  <>
    {list.map((n, i) => (
      <Sequence key={n} from={i * each} durationInFrames={each}>
        <Poster n={n} dur={each} />
      </Sequence>
    ))}
  </>
);

// Three columns of posters; the middle one rises while the outer two fall.
const COLS = [
  ['Rotterdam_poster', 'FF_liverpool_poster', 'Glasgow_Halloween', 'Mannheim_open'],
  ['Now_Open_2', 'Photobooth_poster', 'Swin_is_in_2.1', 'b_smith_3'],
  ['German_Swim', 'hh_koln', 'mx3_poster_blue', 'tj_poster'],
];
// Each poster keeps its own proportions (pixel sizes of public/aa/*.jpg); a fixed box with
// objectFit cover cut the tops and bottoms off (Carlos: "Photo Booth", "Coming Soon").
const SIZE: Record<string, [number, number]> = {
  Rotterdam_poster: [991, 1400], FF_liverpool_poster: [989, 1400], Glasgow_Halloween: [992, 1400], Mannheim_open: [989, 1400],
  Now_Open_2: [906, 1400], Photobooth_poster: [906, 1400], 'Swin_is_in_2.1': [990, 1400], b_smith_3: [989, 1400],
  German_Swim: [990, 1400], hh_koln: [1000, 1400], mx3_poster_blue: [906, 1400], tj_poster: [906, 1400],
};
const Wall: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const CW = 330;
  const GAP = 28;
  const enter = prog(f, 0, 16);
  return (
    <AbsoluteFill style={{background: FIELD, overflow: 'hidden'}}>
      {COLS.map((col, c) => {
        const dir = c === 1 ? -1 : 1;
        const travel = interpolate(f, [0, dur], [0, 300]) * dir;
        const base = c === 1 ? -120 : -760;
        const x = W / 2 - CW / 2 + (c - 1) * (CW + 44);
        return (
          <div key={c} style={{position: 'absolute', left: x, top: base + travel + (1 - enter) * 80 * dir, opacity: enter}}>
            {col.map((n, i) => {
              const h = (k: string) => Math.round((CW * SIZE[k][1]) / SIZE[k][0]);
              const top = col.slice(0, i).reduce((t, k) => t + h(k) + GAP, 0);
              return <Img key={n} src={src(n)} style={{position: 'absolute', top, left: 0, width: CW, height: h(n), boxShadow: SHADOW}} />;
            })}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Full-bleed catalog spread with a slow push-in.
const Push: React.FC<{n: string; dur: number; from?: number; to?: number; origin?: string}> = ({n, dur, from = 1.02, to = 1.1, origin = 'center'}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [from, to]);
  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
      <Img src={src(n)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: origin}} />
    </AbsoluteFill>
  );
};

// A row of posters sliding left past the camera.
const ROW = ['guy', 'olivia', 'Dusseldorf', 'rest_big', 'large_poster_manheim', 'Rutgers_poster', 'sidewalk2', 'sidewalk4'];
const Row: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const PH = 500;
  const GAP = 32;
  const widths = [395, 395, 333, 353, 353, 377, 517, 517]; // 500 tall at each image's aspect
  const lefts: number[] = [];
  widths.forEach((w, i) => lefts.push(i === 0 ? 0 : lefts[i - 1] + widths[i - 1] + GAP));
  const x = interpolate(f, [0, dur], [140, -1500], {easing: (t) => t});
  const enter = prog(f, 0, 14, easeOut);
  return (
    <AbsoluteFill style={{background: FIELD, overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: (H - PH) / 2, left: x + (1 - enter) * 240}}>
        {ROW.map((n, i) => (
          <Img key={n} src={src(n)} style={{position: 'absolute', left: lefts[i], top: 0, width: widths[i], height: PH, objectFit: 'cover', boxShadow: SHADOW}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const AmericanApparelReel: React.FC = () => (
  <AbsoluteFill style={{background: FIELD}}>
    {/* quick cuts; the reel ends on the same poster so the loop is seamless */}
    <Sequence from={0} durationInFrames={84}>
      <Cuts each={12} list={['Bay_breakers_2436', 'Now_Open', 'Dusseldorf_moving', 'UK5_U_Poster', 'Guerilla_Poster_AM2', 'Now_Open_2', 'Dusseldorf']} />
    </Sequence>
    <Sequence from={84} durationInFrames={90}><Wall dur={90} /></Sequence>
    <Sequence from={174} durationInFrames={36}><Push n="aa_1" dur={36} /></Sequence>
    <Sequence from={210} durationInFrames={34}><Push n="aa_4" dur={34} from={1.1} to={1.02} origin="left center" /></Sequence>
    <Sequence from={244} durationInFrames={80}><Row dur={80} /></Sequence>
    <Sequence from={324} durationInFrames={34}><Push n="aa_8" dur={34} /></Sequence>
    <Sequence from={358} durationInFrames={50}>
      <Cuts each={10} list={['Rotterdam_poster', 'guy', 'Swin_is_in_2.1', 'olivia', 'tj_poster']} />
    </Sequence>
    <Sequence from={408} durationInFrames={12}><Poster n="Bay_breakers_2436" dur={12} from={0.965} to={1} /></Sequence>
  </AbsoluteFill>
);
