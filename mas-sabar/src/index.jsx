import React from 'react';
import {registerRoot, Composition, Still, staticFile, continueRender, delayRender} from 'remotion';
import {Ep01} from './Ep01';
import {CharacterSheet, OfficePlate, SabarCutout} from './Sheet';
import {KeyFrame, OfficeV2Plate, SheetV2} from './v2/Look';
import {Look3, Type3, Chin3, Minyak3} from './v3/Look';
import {MotionTest} from './v3/Motion';
import T from './ep01/timeline.json';

const h = delayRender('fonts');
Promise.all([['Jakarta', 'PlusJakartaSans-800.ttf', '800'], ['Jakarta', 'PlusJakartaSans-600.ttf', '600'], ['Lilita', 'LilitaOne.ttf', '400'], ['VT', 'VT323.ttf', '400']]
  .map(([f, u, w]) => new FontFace(f, `url(${staticFile('fonts/' + u)})`, {weight: w}).load().then((x) => document.fonts.add(x)))).then(() => continueRender(h));
const Root = () => (<>
  <Still id="CharacterSheet" component={CharacterSheet} width={3600} height={3260} />
  <Still id="OfficePlate" component={OfficePlate} width={1080} height={1920} />
  <Still id="SabarCutout" component={SabarCutout} width={1080} height={1340} />
  <Still id="V2-Look" component={KeyFrame} width={1080} height={1920} />
  <Still id="V2-Office" component={OfficeV2Plate} width={1080} height={1920} />
  <Still id="V2-Sheet" component={SheetV2} width={3200} height={2760} />
  <Still id="V3-Look" component={Look3} width={1080} height={1920} />
  <Still id="V3-Type" component={Type3} width={1080} height={1920} />
  <Still id="V3-Chin" component={Chin3} width={1080} height={1920} />
  <Still id="V3-Minyak" component={Minyak3} width={1080} height={1920} />
  <Composition id="V3-Motion" component={MotionTest} width={1080} height={1920} fps={60} durationInFrames={960} />
  <Composition id="Ep01-KartuATM" component={Ep01} width={1080} height={1920} fps={T.fps} durationInFrames={T.frames} />
</>);
registerRoot(Root);
