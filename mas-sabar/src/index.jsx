import React from 'react';
import {registerRoot, Composition, Still, staticFile, continueRender, delayRender} from 'remotion';
import {Ep01} from './Ep01';
import {CharacterSheet, OfficePlate, SabarCutout} from './Sheet';
import {KeyFrame, OfficeV2Plate, SheetV2} from './v2/Look';
import {Look3, Type3, Chin3, Minyak3, Ref3} from './v3/Look';
import {MotionTest} from './v3/Motion';
import {Motion5} from './v5/Motion';
import {Look5, Diam5, Pasrah5, Minyak5, Probe5} from './v5/Flat';
import {Look4, Chin4, Minyak4, Probe4} from './v4/Cartoon';
import {Motion4} from './v4/Motion';
import {Ep02} from './v5/Ep02';
import {Ep03} from './v5/Ep03';
import T from './ep01/timeline.json';
import T2 from './ep02/timeline.json';
import T3 from './ep03/timeline.json';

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
  <Still id="V3-Ref" component={Ref3} width={1024} height={1024} defaultProps={{m: 0}} />
  <Still id="V3-Ref-Chin" component={Ref3} width={1024} height={1024} defaultProps={{m: 1, look: 0.34, lookY: -0.05, turn: 0.5}} />
  <Still id="V3-Ref-Minyak" component={Ref3} width={1024} height={1024} defaultProps={{m: 1, to: 'minyak', blink: 1}} />
  <Still id="V5-Look" component={Look5} width={1080} height={1920} />
  <Still id="V5-Diam" component={Diam5} width={1080} height={1920} />
  <Still id="V5-Pasrah" component={Pasrah5} width={1080} height={1920} />
  <Still id="V5-Minyak" component={Minyak5} width={1080} height={1920} />
  <Still id="V5-P1" component={Probe5} width={1080} height={1920} defaultProps={{open: 0.75, look: 0.3, tilt: 1.5, tap: [0, 1, 0, 0]}} />
  <Still id="V5-P2" component={Probe5} width={1080} height={1920} defaultProps={{close: 1, tilt: -1.5, open: 0.25, tap: [0, 0, 0, 1]}} />
  <Still id="V4-Look" component={Look4} width={1080} height={1920} />
  <Still id="V4-Chin" component={Chin4} width={1080} height={1920} />
  <Still id="V4-Minyak" component={Minyak4} width={1080} height={1920} />
  <Still id="V4-P1" component={Probe4} width={1080} height={1920} defaultProps={{open: 0.7, look: 0.3, tilt: 1.5, tap: [0, 1, 0, 0]}} />
  <Still id="V4-P3" component={Probe4} width={1080} height={1920} defaultProps={{pose: 'chin', close: 1, open: 0.8}} />
  <Still id="V4-P2" component={Probe4} width={1080} height={1920} defaultProps={{pose: 'chin', look: 0.25}} />
  <Still id="V3-Look" component={Look3} width={1080} height={1920} />
  <Still id="V3-Type" component={Type3} width={1080} height={1920} />
  <Still id="V3-Chin" component={Chin3} width={1080} height={1920} />
  <Still id="V3-Minyak" component={Minyak3} width={1080} height={1920} />
  <Composition id="Ep03-KodeRahasia" component={Ep03} width={1080} height={1920} fps={60} durationInFrames={Math.ceil(T3.duration * 60)} />
  <Composition id="Ep02-WiFiMati" component={Ep02} width={1080} height={1920} fps={60} durationInFrames={Math.ceil(T2.duration * 60)} />
  <Composition id="V5-Motion" component={Motion5} width={1080} height={1920} fps={60} durationInFrames={960} />
  <Composition id="V4-Motion" component={Motion4} width={1080} height={1920} fps={60} durationInFrames={960} />
  <Composition id="V3-Motion" component={MotionTest} width={1080} height={1920} fps={60} durationInFrames={960} />
  <Composition id="Ep01-KartuATM" component={Ep01} width={1080} height={1920} fps={T.fps} durationInFrames={T.frames} />
</>);
registerRoot(Root);
