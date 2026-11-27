import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, interpolate, OffthreadVideo, registerRoot, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

type Item = {label: string; value?: number; detail?: string; at?: number};
type Scene = {start: number; end: number; kind: string; mode: 'full'|'overlay'|'split'|'local'; title: string; items: Item[]; unit?: string; source?: string; points?: [number, number][]; geometry?: string};
type Cue = {start: number; end: number; text: string};
type Plan = {duration: number; width: number; height: number; scenes: Scene[]; captions: Cue[]; video?: string; logo?: string; accent?: string; demo?: boolean};
const ink = '#101116';
const paper = '#f8f6f1';
const muted = '#b7b4ae';
const font = '"Microsoft YaHei", "Segoe UI", sans-serif';

const Graphic = ({s, color}: {s: Scene; color: string}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reveal = (delay = 0) => interpolate(f, [delay * fps, (delay + .48) * fps], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  const items = s.items;
  const timed = (item: Item | undefined, fallback = 0) =>
    reveal(item?.at === undefined ? fallback : Math.max(0, item.at - s.start));
  const values = items.map(i => i.value ?? 0);
  const ceiling = Math.max(1, ...values);
  const floor = Math.min(0, ...values);
  const y = (v: number) => 521 - (v - floor) / (ceiling - floor) * 215;
  const x = (i: number) => 130 + i * 620 / Math.max(1, values.length - 1);
  const text = (content: React.ReactNode, x: number, y: number, size = 29, fill = paper, anchor: 'start'|'middle' = 'start') =>
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor}>{content}</text>;
  const node = (item: Item, index: number, x: number, y: number, w: number, h: number) =>
    <g key={index} opacity={timed(item, index * .13)}>
      <rect x={x} y={y} width={w} height={h} rx="18" fill="#24252c" stroke="#3a3b42"/>
      {text(item.label, x + w / 2, y + h / 2 + (item.detail ? -4 : 10), 29, paper, 'middle')}
      {item.detail && text(item.detail, x + w / 2, y + h / 2 + 30, 20, muted, 'middle')}
    </g>;
  let body: React.ReactNode;
  switch (s.kind) {
    case 'bars': {
      const gap = 690 / values.length;
      body = <>{[0, .5, 1].map(p => {
        const v = floor + (ceiling-floor)*p;
        return <g key={p}><line x1="94" x2="823" y1={y(v)} y2={y(v)} stroke="#43444d"/>{text(Number(v.toFixed(1)), 52, y(v)+8, 21, muted)}</g>;
      })}{items.map((it, i) => {
        const progress = timed(it, i * .13);
        const top = y(values[i] * progress);
        const xx = 110 + gap * (i + .5);
        return <g key={i}>
          <rect x={xx-gap*.27} y={Math.min(y(0), top)} width={gap*.54} height={Math.abs(y(0)-top)} rx="9" fill={i === values.length-1 ? color : '#84604d'}/>
          {progress>0 && text(it.value, xx, top + (values[i]<0 ? 28 : -14), 35, paper, 'middle')}
          {text(it.label, xx, 565, 26, muted, 'middle')}
        </g>;
      })}</>;
      break;
    }
    case 'line':
      body = <><line x1="100" x2="790" y1={y(0)} y2={y(0)} stroke="#50525a"/>
        <path d={values.map((v,i)=>`${i?'L':'M'}${x(i)} ${y(v)}`).join(' ')} fill="none" stroke={color} strokeWidth="8" pathLength="1" strokeDasharray={`${reveal()} 1`}/>
        {items.map((it,i)=><g key={i} opacity={timed(it,.2+i*.1)}><circle cx={x(i)} cy={y(values[i])} r="8" fill={color}/>{text(it.value,x(i),y(values[i])-19,31,paper,'middle')}{text(it.label,x(i),576,23,muted,'middle')}</g>)}</>;
      break;
    case 'donut': {
      const total = values.reduce((a,b) => a+b, 0);
      let offset = 0;
      body = <>{items.map((it,i) => {
        const share = values[i]/total;
        const start = offset;
        offset += share;
        return <g key={i}><circle cx="268" cy="412" r="111" fill="none" stroke={[color,'#a87350','#575967','#34343e'][i%4]} strokeWidth="45" pathLength="1" strokeDasharray={`${share * reveal()} 1`} strokeDashoffset={-start} transform="rotate(-90 268 412)"/>
          {text(`${it.label}  ${Math.round(share*100)}%`,480,340+i*55,34)}</g>;
      })}{text(total,268,424,50,paper,'middle')}</>;
      break;
    }
    case 'timeline':
    case 'flow': {
      const step = 680 / items.length;
      body = <><line x1="105" y1="380" x2={105+680*reveal()} y2="380" stroke={color} strokeWidth="5"/>
        {items.map((it,i)=><g key={i} opacity={timed(it,i*.16)}>
          <circle cx={100+step*(i+.5)} cy="380" r="13" fill={color}/>
          {s.kind==='flow' && i<items.length-1 && <path d={`M${100+step*(i+1)-10} 369l12 11-12 11`} stroke={color} strokeWidth="4" fill="none"/>}
          {text(i+1,100+step*(i+.5),336,26,color,'middle')}
          {node(it,i,100+step*i+4,421,step-8,112)}
        </g>)}</>;
      break;
    }
    case 'compare':
      body = <>{items.map((it,i)=>node(it,i,80+i*385,339,355,151))}
        <line x1="450" y1="325" x2="450" y2="509" stroke={color} opacity={reveal()}/></>;
      break;
    case 'structure':
      body = <>{items.slice(1).map((it,i)=><g key={i}><path d={`M450 357 L${180+270*i} 450`} stroke={color} fill="none" opacity={reveal(i*.15)}/>{node(it,i,65+270*i,450,230,80)}</g>)}{node(items[0],0,310,274,280,83)}</>;
      break;
    case 'map':
      body = <><path d={s.geometry} fill="#282c31" stroke="#555b65" strokeWidth="2"/><path d={(s.points??[]).map(([px,py],i)=>`${i?'L':'M'}${px} ${py}`).join(' ')} fill="none" stroke={color} strokeWidth="7" pathLength="1" strokeDasharray={`${reveal()} 1`}/>
        {(s.points??[]).map(([px,py],i)=><g key={i} opacity={reveal(.17*i)}><circle cx={px} cy={py} r="8" fill={color}/>{text(items[i]?.label,px+12,py-12,25)}</g>)}</>;
      break;
    case 'geometry':
      body = <><g transform={`translate(450 411) rotate(${18*reveal()})`} fill="none" stroke={color} strokeWidth="5">
        <path d="M-130 -67H68V92H-130Z M-68 -124H130V35H-68Z M-130 -67L-68 -124 M68 -67L130 -124 M68 92L130 35 M-130 92L-68 35"/>
      </g>{text(items[0]?.label,450,593,30,muted,'middle')}</>;
      break;
    default:
      body = <g opacity={timed(items[0])} transform={`translate(0 ${20*(1-timed(items[0]))})`}>
        {text(s.kind==='count' ? Math.round(values[0]*timed(items[0])).toLocaleString('zh-CN') : items[0]?.label,450,444,94,color,'middle')}
        {text(items[0]?.detail,450,518,31,paper,'middle')}
      </g>;
  }
  return <svg width="100%" height="100%" viewBox="0 0 900 660" role="img" aria-label={s.title} style={{fontFamily:font}}>
    <rect x="1" y="1" width="898" height="658" rx="31" fill={ink} stroke="#393941"/>
    <rect x="58" y="58" width="47" height="4" rx="2" fill={color}/>
    {text(s.title,58,136,54)}{text(s.unit,60,187,26,muted)}
    {body}{text(s.source,58,625,21,muted)}
  </svg>;
};

const Film = (p: Plan) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const scene = p.scenes.find(s => frame >= Math.round(s.start*30) && frame < Math.round(s.end*30));
  const cue = p.captions.find(c => t >= c.start && t < c.end);
  const portrait = p.height > p.width;
  const mode = p.video ? scene?.mode : 'full';
  const color = p.accent ?? '#ff861f';
  return <AbsoluteFill style={{background:ink,color:paper,fontFamily:font}}>
    {p.video && <OffthreadVideo src={staticFile(p.video)} muted style={mode === 'split'
      ? {position:'absolute',width:portrait?'100%':'48%',height:portrait?'39%':'100%',objectFit:'contain',left:0,top:0}
      : {width:'100%',height:'100%',objectFit:'contain'}}/>}
    {scene && <Sequence from={Math.round(scene.start*30)} durationInFrames={Math.round(scene.end*30)-Math.round(scene.start*30)}>
      <div style={{position:'absolute',inset:0,display:'flex',
        ...(mode==='full' ? {background:ink,padding:portrait?'12% 5%':'5% 13%'}
          : mode==='split' ? (portrait ? {top:'39%',bottom:'17%',left:'5%',right:'5%'} : {left:'49%',right:'4%',top:'10%',bottom:'18%'})
          : mode==='local' ? {left:'54%',right:'4%',top:'12%',bottom:'32%'}
          : {left:portrait?'7%':'53%',right:'5%',top:portrait?'13%':'11%',bottom:portrait?'54%':'32%'}),
      }}><Graphic s={scene} color={color}/></div>
    </Sequence>}
    {p.logo && <Img src={staticFile(p.logo)} style={{position:'absolute',top:'4%',left:'5%',width:'11%',objectFit:'contain'}}/>}
    {p.demo && <span style={{position:'absolute',top:'4%',right:'5%',fontSize:23,color:muted,background:ink,padding:'8px 15px'}}>合成测试 · 示例信息</span>}
    {cue && <div style={{position:'absolute',bottom:portrait?'12%':'6%',left:'7%',right:'7%',textAlign:'center',fontSize:portrait?45:42,fontWeight:650,lineHeight:1.35}}>
      <span style={{background:'#121318ec',padding:'9px 19px',borderRadius:10,boxDecorationBreak:'clone'}}>{cue.text}</span>
    </div>}
  </AbsoluteFill>;
};
const empty: Plan = {duration:1,width:1920,height:1080,scenes:[],captions:[]};
registerRoot(() => <Composition id="SemanticMotion" component={Film} fps={30} width={1920} height={1080} durationInFrames={30} defaultProps={empty}
  calculateMetadata={({props})=>({width:props.width,height:props.height,durationInFrames:Math.ceil(props.duration*30)})}/>);
