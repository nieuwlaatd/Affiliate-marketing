import React from 'react';
import { Composition } from 'remotion';
import { ClaimVsChecked, FPS, totalFrames, type ClaimVsCheckedProps } from './ClaimVsChecked';
import demo from './data/claim-demo.json';

/**
 * Een nieuwe video = een nieuw JSON-bestand in src/data met eigen, bronvermelde
 * getallen, gerenderd met: npx remotion render src/index.ts ClaimVsChecked out/x.mp4 --props=src/data/x.json
 * De lengte volgt uit `seconds` in de props (afgestemd op de voice-over).
 */
export const Root: React.FC = () => (
  <Composition
    id="ClaimVsChecked"
    component={ClaimVsChecked}
    durationInFrames={totalFrames(demo as ClaimVsCheckedProps)}
    calculateMetadata={({ props }) => ({ durationInFrames: totalFrames(props) })}
    fps={FPS}
    width={1080}
    height={1920}
    defaultProps={demo as ClaimVsCheckedProps}
  />
);
