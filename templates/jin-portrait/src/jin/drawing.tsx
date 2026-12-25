import React from 'react'
import {colors as C,fit} from './theme'
const D=C.ink,G=C.green,A=C.gold,S=C.sand,M=C.light,W=C.ivory,L='#c4d5c6',Q='#557266',Y='#dcefbf'
const R=(x,y,w,h,c=W,r=16)=><rect x={x} y={y} width={w} height={h} rx={r} fill={c}/>
const T=(x,y,txt,z=32,color=D,width=780,align='middle',wt=700)=><text x={x} y={y} fontSize={fit(String(txt),z,width)} fontWeight={wt} fill={color} textAnchor={align}>{txt}</text>
const dot=(x,y,r,f)=><circle cx={x} cy={y} r={r} fill={f}/>
const path=(d,c=G,w=4,f='none',dash='none')=><path d={d} stroke={c} fill={f} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash}/>
const ln=(x,y,u,v,c=G,w=4,dash='none')=>path('M'+x+' '+y+'L'+u+' '+v,c,w,'none',dash)
const pill=(x,y,w,h,txt,bg=G,fg=W,z=30)=><g>{R(x,y,w,h,bg,10)}{T(x+w/2,y+h/2+z*.34,txt,z,fg,w-18)}</g>
const arrow=(x,y,u,v,p=1,c=G,w=5)=>{
 const dx=x+(u-x)*p,dy=y+(v-y)*p
 return <g opacity={p>0?1:0}>{ln(x,y,dx,dy,c,w)}<g transform={'translate('+dx+' '+dy+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')'}>{path('M-13 -9L0 0L-13 9',c,w)}</g></g>
}
const list=(n,cb)=>Array.from({length:n},(_,i)=><g key={i}>{cb(i)}</g>)
const sym={
 school:'M-49 -19L0 -46L49 -19Z M-48 36H48M-54 45H54 M-32 -10V25M-11 -10V25M11 -10V25M32 -10V25',
 book:'M0 -25Q-22 -40 -47 -34V32Q-18 26 0 40Q18 26 47 32V-34Q22 -40 0 -25V40 M-35 -14L-14 -9M35 -14L14 -9M-35 4L-14 9M35 4L14 9',
 bed:'M-48 -30V37M-48 19H48V38M-47 3H45V18M-13 3V-18H34Q45 -18 45 -4V3M-36 -15A8 8 0 1 1 -20 -15A8 8 0 1 1 -36 -15',
 bowl:'M-46 -3Q-43 38 0 38Q43 38 46 -3ZM-20 43H20M-23 -16Q-14 -25 -23 -38M0 -16Q9 -25 0 -38M23 -16Q32 -25 23 -38',
 doc:'M-32 -44H13L34 -23V44H-32ZM13 -44V-23H34M-16 -6H16M-16 10H16M-16 26H2',
 cross:'M-14 -44H14V-14H44V14H14V44H-14V14H-44V-14H-14Z',
 cap:'M-52 -10L0 -36L52 -10L0 16ZM-30 3V24Q0 46 30 24V3M51 -9V21',
 check:'M-38 -1L-10 27L40 -29',
 test:'M-25 -42H25M-15 -42V-10L-46 35Q-50 43 -39 43H39Q50 43 46 35L15 -10V-42M-26 9H26M-7 23H-5M10 31H12',
 math:'M-44 12L-22 -40L36 12Z M-22 -40V12M-29 12V4H-22M-44 34H37',
 science:'M-46 0A46 16 0 1 0 46 0A46 16 0 1 0 -46 0M-23 -40A46 16 60 1 0 23 40A46 16 60 1 0 -23 -40M23 -40A46 16 120 1 0 -23 40A46 16 120 1 0 23 -40',
 lock:'M-31 -6H31V42H-31ZM-21 -6V-23A21 21 0 0 1 21 -23V-6M0 12V24',
 cal:'M-42 -35H42V39H-42ZM-42 -12H42M-20 -45V-22M20 -45V-22M-17 11L-3 23L19 1',
 run:'M15 -31A9 9 0 1 1 33 -31A9 9 0 1 1 15 -31M-38 1L-24 -18L9 -13L25 3L46 -7M9 -11L-5 12L20 23L15 45M-5 12L-22 35L-48 32'
}
const icon=(x,y,kind,c=G,k=1)=><g transform={'translate('+x+' '+y+') scale('+k+')'}>{path(sym[kind],c,5.4)}</g>
export {D,G,A,S,M,W,L,Q,Y,R,T,dot,path,ln,pill,arrow,list,icon,sym}
