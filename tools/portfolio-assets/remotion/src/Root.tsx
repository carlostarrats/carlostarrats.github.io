import React from 'react';
import {Composition} from 'remotion';
import {ControlReel} from './Control';
import {EloquiiReel} from './Eloquii';
import {SURFACE_FRAMES, SurfaceReel} from './Surface';
import {LINEFORM_FRAMES, LineformReel} from './Lineform';
import {ADAPTIVESHOP_FRAMES, AdaptiveShopReel} from './AdaptiveShop';
import {RANKBEE_FRAMES, RankBeeReel} from './RankBee';
import {AA_FRAMES, AmericanApparelReel} from './AmericanApparel';
import {LOCA_FRAMES, LoCAReel} from './LoCA';

export const Root: React.FC = () => (
  <>
    <Composition id="control" component={ControlReel} durationInFrames={420} fps={30} width={1376} height={820} />
    <Composition id="eloquii" component={EloquiiReel} durationInFrames={450} fps={30} width={1376} height={780} />
    <Composition id="surface" component={SurfaceReel} durationInFrames={SURFACE_FRAMES} fps={30} width={1376} height={722} />
    <Composition id="lineform" component={LineformReel} durationInFrames={LINEFORM_FRAMES} fps={30} width={1376} height={852} />
    <Composition id="adaptiveshop" component={AdaptiveShopReel} durationInFrames={ADAPTIVESHOP_FRAMES} fps={30} width={1376} height={852} />
    <Composition id="rankbee" component={RankBeeReel} durationInFrames={RANKBEE_FRAMES} fps={30} width={1376} height={852} />
    <Composition id="aa" component={AmericanApparelReel} durationInFrames={AA_FRAMES} fps={30} width={1376} height={780} />
    <Composition id="loca" component={LoCAReel} durationInFrames={LOCA_FRAMES} fps={30} width={1376} height={852} />
  </>
);
