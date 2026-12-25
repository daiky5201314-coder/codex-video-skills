import React from 'react'
import {Composition, registerRoot} from 'remotion'
import {Jin} from './src/jin/Jin'
import plan from './plan/plan.json'
import cues from './plan/cues.json'

const {fps, duration} = plan.meta
function Root() {
  return <Composition id="JinPortrait" component={Jin} width={1080} height={1920}
    fps={fps} durationInFrames={Math.round(fps * duration)} defaultProps={{plan, cues}} />
}
registerRoot(Root)
