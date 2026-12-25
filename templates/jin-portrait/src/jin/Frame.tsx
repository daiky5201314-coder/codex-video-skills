import React from 'react'
import {colors as c, at,fit,box} from './theme'
import {Diagram} from './diagrams'
import {Lesson} from './Lesson'
export function Label({x,y,size=32,width=800,fill=c.ink,center=false,value,weight=700}:any){
 return <text x={x} y={y} fill={fill} fontWeight={weight} fontSize={fit(value,size,width)} textAnchor={center?'middle':'start'}>{value}</text>
}
export function ChapterNav({chapters,t,live}:any){
 const active=chapters.filter(a=>a.at<=t).length-1,w=828/chapters.length
 return <g data-global-timeline="persistent">
 <rect x="98" y="206" width="828" height="58" rx="11" fill={live?c.ink:c.ivory}/>
 {chapters.map((a,i)=><g key={i}>
 {i===active&&<rect x={100+i*w} y="209" width={w-4} height="52" rx="9" fill={live?c.soft:c.green}/>}
 <Label x={98+(i+.5)*w} y={245} center size={26} width={w-12} fill={live===(i===active)?c.ink:c.ivory} value={a.label}/>
 </g>)}</g>
}
function Captions({cue,live}:any){
 if(!cue)return null
 const lines=cue.text.split('\n'), h=lines.length===1?88:136
 return <g>
 {!live&&<rect x={96} y={1460-h/2} width={830} height={h} rx={16} fill="#162c24"/>}
 {lines.map((s,i)=>{
 const pos=cue.focus?s.indexOf(cue.focus):-1
 const parts=pos<0?[s]:[s.slice(0,pos),cue.focus,s.slice(pos+cue.focus.length)]
 return <text key={i} x={live?540:511} y={1476+(i-(lines.length-1)/2)*55} textAnchor="middle" fontWeight={700} fontSize={fit(s,46,785)} fill="white" stroke={live?'#14291f':'none'} strokeWidth={live?7:0} paintOrder="stroke">{parts.map((p,k)=><tspan key={k} fill={k===1?c.lime:'#fff'}>{p}</tspan>)}</text>
 })}</g>
}
function Presenter({s,t,chapters}:any){
 const b=s.items.filter(i=>i.at<=t).at(-1)
 const overview=s.overview
 if(overview&&overview.at<=t&&t<overview.end){
  const w=792/chapters.length
  return <g>
   <rect x={98} y={298} width={828} height={146} rx={16} fill={c.ink} opacity={.96}/>
   <Label x={120} y={340} size={26} fill={c.soft} value={overview.title}/>
   {chapters.map((ch,i)=><g key={i} opacity={at(t,overview.at+.12*i,.25)}>
    <rect x={118+i*w} y={363} rx={8} width={w-7} height={56} fill={c.ivory}/>
    <Label x={118+(i+.5)*w-3} y={400} center width={w-15} size={24} value={ch.label}/>
   </g>)}
  </g>
 }
 return <g><rect x={98} y={298} width={828} height={146} rx={16} fill={c.ink} opacity={.94}/>
 <Label x={120} y={344} size={25} fill={c.soft} value={s.tag}/>
 <Label x={120} y={406} size={39} width={777} fill={c.ivory} value={b?.title||s.title}/>
 </g>
}
function Conclusion({s,t}:any){
 const item=s.items.filter(b=>b.note&&b.at<=t).at(-1)
 const lines=(s.notes?.filter(a=>a.at<=t).at(-1)?.words||(s.update&&s.update.at<=t?s.update.note:item?.note||s.note)).split('|')
 return <g><rect x={98} y={box.y} width={520} height={box.h} rx={16} fill={c.light}/>
 <Label x={124} y={1160} size={25} fill={c.green} value={s.tip||'讲解要点'}/>
 {lines.map((l,i)=><Label key={i} x={124} y={1251+i*46-(lines.length-1)*19} size={34} width={468} value={l}/>)}</g>
}
function Outro({s,t}:any){
 return <g opacity={at(t,s.start,.4)}>
 <path d="M540 686 Q480 645 421 663 L421 754 Q490 737 540 779 Q599 737 659 754 L659 663 Q590 645 540 686 V779" fill="none" stroke={c.gold} strokeWidth="5"/>
 <text x={540} y={955} textAnchor="middle" fontFamily="Georgia" fontStyle="italic" fontSize={172} fill={c.gold}>JIN.</text>
 <Label x={540} y={1040} center value={s.title} size={42}/>
 <Label x={540} y={1150} center value={s.tag} size={34} fill={c.gold}/></g>
}
export function Frame({plan,cues,t,nav=true,navOnly=false}:any){
 const s=plan.scenes.find(a=>a.end>t)||plan.scenes.at(-1)
 const live=s.type==='live',cue=cues.find(a=>a.start<=t&&t<a.end)
 return <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} style={{fontFamily:'Microsoft YaHei, Noto Sans CJK SC, Noto Sans SC, PingFang SC, sans-serif'}}>
 {!navOnly&&<>
 {!live&&<rect width="1080" height="1920" fill={c.paper}/>}
 {live?<Presenter s={s} t={t} chapters={plan.chapters}/>:s.type==='outro'?<Outro s={s} t={t}/>:<>
 <Label x={99} y={327} size={25} fill={c.green} value={s.tag}/>
 <Label x={96} y={401} size={46} width={828} value={s.title}/>
 <g transform={s.source&&s.type==='lesson'?'translate(0 24) scale(1 .95)':undefined}>
 {s.type==='lesson'?<Lesson s={s} t={t}/>:<Diagram s={s} t={t}/>}
 </g>
 {s.source&&<Label x={100} y={1076} size={21} weight={400} fill="#506255" value={s.source}/>}
 <Conclusion s={s} t={t}/>
 </>}
 <Captions cue={cue} live={live}/></>}
 {nav&&<ChapterNav chapters={plan.chapters} t={t} live={live}/>}
 </svg>
}
