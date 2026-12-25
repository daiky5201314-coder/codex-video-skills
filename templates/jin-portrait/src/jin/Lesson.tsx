import React from 'react'
import {D,G,A,S,M,W,L,Q,Y,R,T,dot,path,ln,pill,arrow,list,icon} from './drawing'
import {CustomLesson} from './CustomLesson'

// All times are on the rough-cut clock. The local drawing area is 828 x 610.
export const progress=(time:number,start:number,duration=.52)=>{
 const u=Math.min(1,Math.max(0,(time-start)/duration))
 return u*u*(3-2*u)
}
export function Lesson({s,t}:any){
 const g=s.graphic, items=s.items, n=items.length
 const p=(x:any)=>progress(t,x.at,x.duration??.65)
 const fade=(x:any,node:any)=><g opacity={progress(t,x.at,Math.min(.32,x.duration??.32))}>{node}</g>
 const num=(v:number)=>String(+v.toFixed(4))
 const unit=g.unit??''
 const note=s.result&&fade(s.result,pill(15,531,798,66,s.result.text,G,W,31))
 const frame=(node:any)=><g transform="translate(98 448)">{node}{note}</g>
 const tile=(x,y,w,h,b,i)=> <g>
   {R(x,y,w,h,i%2?S:M)}
   {icon(x+w/2,y+h*.30,b.icon||'doc',i%2?A:G,Math.min(.95,h/234))}
   {T(x+w/2,y+h*.69,b.title,34,i%2?A:G,w-22)}
   {b.detail&&T(x+w/2,y+h*.89,b.detail,25,D,w-20)}
 </g>
 switch(g.kind){
 case 'count': {
   const cols=g.columns||10, pitch=748/cols
   return frame(<>{R(0,0,828,608)}
    {list(2,i=>{
     const a=items[i], y=i?348:0, rows=Math.ceil(a.value/cols), h=(i?91:210)/rows
     return <>{T(38,y+56,a.title,33,i?A:G,371,'start')}
     {fade(a,T(790,y+61,(a.prefix||'')+a.value+unit,47,i?A:G,365,'end'))}
     {list(a.value,j=>{
      const x=42+j%cols*pitch,top=y+85+Math.floor(j/cols)*h, height=Math.min(h-7,49)
      const fill=Math.min(1,Math.max(0,p(a)*a.value-j))
      return <>{R(x,top,pitch-9,height,i?S:M,5)}{R(x,top+height*(1-fill),pitch-9,height*fill,i?A:G,5)}</>
     })}
     </>})}
     {ln(38,318,790,318,L,3,'7 9')}
     {s.result&&fade(s.result,path('M42 493V507H781V493M411 507V526',A,4))}
   </>)
 }
 case 'limit': {
   const scale=322/Math.max(...items.map(x=>x.value))
   return frame(<>{R(0,0,828,608)}
    {T(35,67,g.baseline,33,G,492,'start')}
    {fade({at:g.baseAt??s.start},T(790,76,num(g.base)+unit,58,G,237,'end'))}
    {ln(36,105,792,105,G,6)}
    {list(9,i=>ln(36,105+40.25*i,55+(i%4===0?19:0),105+40.25*i,Q,3))}
    {list(2,i=>{
     const a=items[i], x=252+352*i, col=i?A:G, end=105+a.value*scale
     return <>{pill(x-153,124,306,55,a.title,i?S:M,col,29)}
      {arrow(x-131,106,x-131,end-6,p(a),col,5)}
      {fade(a,T(x+10,Math.max(217,end-21),'−'+num(a.value)+unit,33,col,212))}
      {ln(x-146,end,x-146+292*p(a),end,col,5)}
      {fade({at:a.resultAt??Math.max(a.at+(a.duration??.65),g.baseAt??s.start)},T(x,end+57,num(g.base-a.value)+unit,49,col,292))}
      {g.riseAt!=null&&arrow(x+130,end-8,x+130,end-63,progress(t,g.riseAt),col,4)}
     </>
    })}
   </>)
 }
 case 'calendar': {
   const first=Date.parse(items[0].date), last=Date.parse(items[1].date)
   const stamp=new Date(first),m=stamp.getUTCMonth(),y=stamp.getUTCFullYear()
   const shift=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7
   const days=new Date(Date.UTC(y,m+1,0)).getUTCDate(),pitch=324/Math.ceil((days+shift)/7)
   const diff=(last-first)/86400000, span=progress(t,g.spanAt,.85)
   const day=(a:any)=>new Date(a.date).getUTCDate()
   return frame(<>{R(0,0,828,609)}{R(0,0,828,74,G,12)}{R(0,46,828,28,G,0)}
    {T(35,51,y+' 年 '+(m+1)+' 月',37,W,371,'start')}{T(787,48,g.label||'',27,Y,350,'end')}
    {list(7,i=>T(88+i*108,116,'一二三四五六日'[i],24,Q))}
    {list(days,i=>{
     const x=88+(i+shift)%7*108,cy=130+(Math.floor((i+shift)/7)+.5)*pitch
     const index=items.findIndex(a=>day(a)===i+1),offset=i+1-day(items[0])
     const v=index>=0?p(items[index]):0,lit=offset>0&&offset<diff&&offset<=span*diff
     return <>{lit&&R(x-52,cy-pitch*.44,104,pitch*.88,S,7)}
      {index>=0&&<g opacity={v}>{R(x-47,cy-pitch*.44,94,pitch*.88,index===0?G:A,10)}</g>}
      {T(x,cy+11,i+1,31,v>.47?W:lit?A:D)}
     </>
    })}
    {ln(32,462,796,462,L,2)}
    {list(2,i=>fade(items[i],<>{T(153+i*521,515,items[i].title,28,i?A:G,234)}
    {T(153+i*521,570,(m+1)+' 月 '+day(items[i])+' 日',39,i?A:G,249)}</>))}
    {arrow(294,557,534,557,span)}
    {fade({at:g.spanAt+.55},T(414,520,'相差 '+diff+' 天',34,D,229))}
   </>)
 }
 case 'path': {
   const [a,gate,b]=items
   return frame(<>{R(0,0,828,610)}
   {ln(62,278,766,278,L,6)}
   {list(2,i=>{
     const group=i?b:a,x=i?644:184,col=i?A:G
     return <>{icon(x,73,group.icon|| (i?'cap':'school'),col,1.07)}
     {T(x,172,group.title,36,col,315)}
     {list(group.value,j=>{
      const width=322/group.value,px=x-161+(j+.5)*width,rad=Math.min(49,width*.43)
      const k=Math.min(1,Math.max(0,p(group)*group.value-j))
      return <>{dot(px,278,rad,i?S:M)}{dot(px,278,rad*k,col)}
      {T(px,288,(i?a.value:0)+j+1,30,k>.55?W:D,rad*1.6)}</>
     })}
     {fade(group,<>{path('M'+(x-150)+' 354v15h300v-15',col,4)}
     {T(x,438,group.detail||group.value+unit,36,col,316)}</>)}</>
   })}
   {fade(gate,<>{R(357,214,114,137,t>=g.passAt?M:S)}
   {icon(414,266,t>=g.passAt?'check':'lock',t>=g.passAt?G:A,.55)}
   {T(414,326,t>=g.passAt?g.passLabel||'通过':gate.title,28,D,107)}
   {T(414,397,gate.detail||gate.title,26,G,160)}</>)}
   </>)
 }
 case 'parts': {
   const width=842/n
   return frame(<>{R(0,0,828,258)}{T(414,66,g.label,31,Q)}
    {ln(40,95,788,95,L,3,'6 10')}
    {t<(g.valueAt??s.start)?T(414,196,g.before||g.label,41):fade({at:g.valueAt??s.start},T(414,206,g.total,68,G,741))}
    {list(n,i=>{
      const a=items[i],x=width*i+(width-14)/2
      return <>{arrow(x,266,x,323,p(a),i%2?A:G)}
       {fade(a,tile(i*width,336,width-14,s.result?180:252,a,i))}</>
    })}
    </>)
 }
 case 'ring': {
   const perimeter=2*Math.PI*174
   return frame(<>{R(0,0,828,609)}{dot(252,258,206,M)}{dot(252,258,142,W)}
    {list(2,i=>{
      const a=items[i],col=i?A:G
      return <><circle cx={252} cy={258} r={174} stroke={col} strokeWidth={64} fill="none"
       transform={'rotate('+(-90+(i?3.6*items[0].value:0))+' 252 258)'}
       strokeDasharray={perimeter*a.value/100*p(a)+' '+perimeter}/>
       {T(635,122+i*202,a.title,34,col,305)}
       {fade(a,T(635,218+i*202,a.value+'%',76,col,300))}
      </>
    })}
    {T(252,267,g.label,37,D,247)}
    {ln(484,258,791,258,L,2)}
   </>)
 }
 case 'matrix': {
   const width=828/g.headings.length,h=402/n
   return frame(<>{R(0,0,828,609)}
    {list(g.headings.length,i=>T(width*(i+.5),62,g.headings[i],29,Q,width-22))}
    {ln(21,88,807,88,L,3)}
    {list(n,i=>{
     const a=items[i],y=96+(i+.5)*h
     return <>{pill(13,y-34,width-26,68,a.title,i%2?A:G,W,30)}
      {a.cells.map((cell,j)=><g key={j}>
      {arrow((j+1)*width-3,y,(j+1)*width+20,y,p(cell),i%2?A:G,4)}
      {fade(cell,cell.text.split('|').map((v,k,lines)=><g key={k}>{T((j+1.5)*width+9,y+10+(k-(lines.length-1)/2)*39,v,30,D,width-48)}</g>))}
      </g>)}</>
    })}
   </>)
 }
 case 'network': {
   return frame(<>{R(0,0,828,505)}
   {list(n,i=>{
    const angle=n===4?[-2.55,-.59,2.55,.59][i]:Math.PI*2*i/n-Math.PI*.5
    const x=414+312*Math.cos(angle),y=252+278*Math.sin(angle)*(n===4?1:.61)
    return <>{ln(x,y,414,252,L,3,'6 9')}{ln(x,y,x+(414-x)*p(items[i]),y+(252-y)*p(items[i]),i<2?G:A,5)}
    {fade(items[i],pill(x-130,y-48,260,96,items[i].title,i<2?M:S,i<2?G:A,32))}</>
   })}
   {dot(414,252,109,W)}{dot(414,252,101,G)}{T(414,264,g.label,36,W,182)}
   </>)
 }
 case 'recap': {
    const cols=n<=4?2:3,w=840/cols
    return frame(list(n,i=>fade(items[i],tile(i%cols*w,Math.floor(i/cols)*254,w-12,235,items[i],i))))
 }
 case 'route':{
   const w=808/n
   return frame(<>{R(0,0,828,510)}
    {T(414,76,g.label,37,G)}
    {list(n,i=>{
     const a=items[i],x=10+w*(i+.5),col=i%2?A:G
     return <>{i>0&&arrow(x-w+55,197,x-55,197,p(a),col)}
     {fade(a,<>{icon(x,197,a.icon||'doc',col,.84)}{T(x,312,a.title,33,col,w-12)}
      {(a.detail||'').split('|').map((l,k)=><g key={k}>{T(x,368+40*k,l,26,Q,w-20)}</g>)}</>)}</>
    })}
    {g.loopAt!=null&&fade({at:g.loopAt},<>{path('M'+(818-w/2)+' 427v37H'+(10+w/2)+'v-37',A,4)}
      {T(414,494,g.loopLabel||'',23,A)}</>)}
   </>)
 }
 case 'custom':return frame(<CustomLesson s={s} t={t}/>)
 default:throw Error('Missing animation: '+g.kind)
 }
}
