import React from 'react'
import {Label} from '../Frame'
import {colors as c,at} from '../theme'

function Row({item,i,n,type,p}:any){
 const flow=type==='flow'||type==='loop', compare=type==='compare', track=type==='track'
 const h=Math.min(182,560/n),y=457+i*h+(flow?8:0)
 const accent=compare&&i%2===1||item.gold
 const color=accent?c.gold:c.green
 const x=track?178:98,w=926-x
 return <g transform={`translate(0 ${y+14*(1-p)})`} opacity={p}>
 {track&&<><path d={`M129 ${h/2}v${i===n-1?0:h}`} stroke={c.green} strokeWidth="4" strokeDasharray="7 7"/><circle cx={129} cy={h/2} r={14} fill={color}/></>}
 <rect x={x} width={w} height={h-20} rx="14" fill={accent?c.sand:c.ivory}/>
 {flow&&i>0&&<path d="M500 -34h24v14h10l-22 22 -22 -22h10Z" fill={color}/>}
 {flow?<><Label x={510} y={h*.39} size={36} width={740} value={item.title} fill={color} center/>
 <Label x={510} y={h*.69} size={28} width={710} value={item.detail} center weight={500}/></>:
 <><rect x={x} width={track?265:251} height={h-20} rx={12} fill={color}/>
 <Label x={x+(track?132:125)} y={h/2+2} center value={item.title} size={34} width={track?240:227} fill={c.ivory}/>
 {item.detail.split('|').map((l,j,arr)=><Label key={j} x={x+(track?292:280)} width={w-(track?316:306)} y={h/2+1+(j-(arr.length-1)/2)*42} size={30} value={l}/>)}</>}
 </g>
}
function Split({s,t}:any){
 const parts=s.items.slice(0,2)
 return <g>{parts.map((item,i)=>{
 const x=98+i*423, p=at(t,item.at)
 return <g key={i} opacity={p} transform={`translate(${x},${453+15*(1-p)})`}>
 <rect width={405} height={407} rx={18} fill={i?c.sand:c.light}/>
 <rect width={405} height={82} rx={14} fill={i?c.gold:c.green}/>
 <Label x={202} y={54} center size={34} width={368} fill="white" value={item.title}/>
 {item.detail.split('|').map((l,j)=><Label key={j} x={202} y={205+j*71} size={j?32:44} center width={365} value={l} fill={i?c.gold:c.green}/>)}
 </g>
 })}
 {s.items.slice(2).map((a,i)=><g key={i} opacity={at(t,a.at)}>
 <rect x={98} y={886+i*78} width={828} height={72} rx={10} fill={i?c.green:c.ivory}/>
 <Label x={512} y={933+i*78} center value={a.title+'   '+a.detail} width={780} size={31} fill={i?'white':c.ink}/></g>)}</g>
}
function Ratio({s,t}:any){
 const first=s.items[0],second=s.items[1],w=804*first.value/100
 return <g>
 <rect x={98} y={456} width={828} height={393} rx={18} fill={c.ivory}/>
 <rect x={110} y={680} width={804} height={64} rx="8" fill={c.light}/>
 {[first,second].map((a,i)=><g key={i} opacity={at(t,a.at)}>
 <Label x={i?717:306} y={545} size={32} center value={a.title}/>
 <Label x={i?717:306} y={638} size={80} center value={a.value+'%'} fill={i?c.gold:c.green}/>
 <rect x={110+(i?w:0)} y={680} width={(i?804-w:w)*at(t,a.at)} height={64} fill={i?c.gold:c.green}/>
 <Label x={i?717:306} y={812} size={26} center value={a.detail}/></g>)}
 {s.items.slice(2).map((a,i)=><Label key={i} x={512} y={923+i*71} center size={32} width={800} value={t>=a.at?a.title+'   '+a.detail:''}/>)}
 </g>
}
function Branch({s,t}:any){
 const root=s.items[0],kids=s.items.slice(1)
 return <g>
 <rect x={270} y={465} width={484} height={116} rx={16} fill={c.green}/>
 <Label x={512} y={536} center fill="white" size={40} width={440} value={t>=root.at?root.title:s.before||'…'}/>
 {kids.map((a,i)=>{
 const w=840/kids.length,x=98+i*w,p=at(t,a.at)
 return <g key={i} opacity={p}>
 <path d={`M512 581V634H${x+w/2-6}V697`} stroke={c.green} fill="none" strokeWidth={4} strokeDasharray="700" strokeDashoffset={700*(1-p)}/>
 <rect x={x} y={695} width={w-12} height={278} rx={15} fill={i%2?c.sand:c.ivory}/>
 <Label x={x+w/2-6} y={781} center size={35} width={w-34} value={a.title} fill={i%2?c.gold:c.green}/>
 {a.detail.split('|').map((l,j)=><Label key={j} x={x+w/2-6} y={862+j*47} center size={28} width={w-32} value={l}/>)}
 </g>
 })}</g>
}
export function Diagram({s,t}:any){
 if(s.type==='split')return <Split s={s} t={t}/>
 if(s.type==='ratio')return <Ratio s={s} t={t}/>
 if(s.type==='branch')return <Branch s={s} t={t}/>
 return <g>{s.items.map((item,i)=><Row key={i} {...{item,i,n:s.items.length,type:s.type,p:at(t,item.at)}}/>)}
 {s.type==='loop'&&<path d="M823 929H955V542H918l12 -10m-12 10 12 10" stroke={c.gold} fill="none" strokeWidth={5} opacity={at(t,s.items.at(-1).at)}/>}</g>
}
