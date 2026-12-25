import React from 'react'
import {AbsoluteFill,OffthreadVideo,Audio,staticFile,useCurrentFrame} from 'remotion'
import {WithGlobalTimeline} from '../custom/GlobalTimeline'
import {Frame} from './Frame'
import {box} from './theme'
export function Jin({plan,cues}:any){
 const t=useCurrentFrame()/plan.meta.fps
 const scene=plan.scenes.find(s=>s.end>t)||plan.scenes.at(-1)
 const url=staticFile(plan.meta.video),live=scene.type==='live'
 const nav=<Frame plan={plan} cues={cues} t={t} navOnly/>
 return <WithGlobalTimeline chapters={plan.chapters} customNav={nav}>
 <Audio src={url}/>
 {live&&<OffthreadVideo muted src={url} style={{width:1080,height:1920}}/>}
 <AbsoluteFill><Frame plan={plan} cues={cues} t={t} nav={false}/></AbsoluteFill>
 {!live&&scene.type!=='outro'&&<div style={{position:'absolute',left:box.x,top:box.y,width:box.w,height:box.h,overflow:'hidden'}}>
 <OffthreadVideo muted src={url} style={{width:box.w,position:'absolute',top:-plan.meta.cropY*box.w/1080}}/>
 </div>}
 </WithGlobalTimeline>
}
