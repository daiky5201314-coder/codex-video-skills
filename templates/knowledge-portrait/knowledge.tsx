import React from 'react';
import {AbsoluteFill, Composition, OffthreadVideo, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import {WithGlobalTimeline} from './src/custom/GlobalTimeline';
import plan from './plan/plan.json';
import captions from './plan/cues.json';
import './portrait.css';
import './knowledge.css';

const clip = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {const p = clip(x); return p * p * (3 - 2 * p);};
const media = 'presenter.mp4';
type Element = {at: number; text: string; hint: string};
type Scene = typeof plan.scenes[number];
const openingBox = [50, 593, 980, 1064];
const lessonBox = [610, 1192, 392, 472];
const closingBox = [74, 864, 932, 790];
const lessonStart = plan.scenes[1].start;
const conclusionStart = plan.scenes.find(s => s.type === 'Focus')!.start;

function Reveal({at, time, children, className = ''}: React.PropsWithChildren<{at: number; time: number; className?: string}>) {
  const p = ease((time - at + .035) / .32);
  return <div className={className} style={{opacity:p, transform:`translateY(${(1-p)*26}px)`}}>{children}</div>;
}

function StepTree({root, rootAt, branches, detail, time}: {
  root: string; rootAt: number; branches: Element[]; detail?: Element; time: number;
}) {
  const rowY = (i: number) => 137 + i * 161;
  const motion = branches.map(e => ease((time - e.at + .05) / .42));
  const trunkEnd = motion.reduce((end, p, i) => {
    if (p === 0) return end;
    const previous = i === 0 ? 73 : rowY(i - 1) + 54;
    return previous + (rowY(i) + 54 - previous) * p;
  }, 73);
  return <div className="step-tree">
    <svg width="928" height="665" viewBox="0 0 928 665" aria-hidden="true">
      <path d={`M126 72V${trunkEnd}`} fill="none" stroke="currentColor" strokeWidth="4"/>
      {motion.map((p,i) => p > 0 && <path key={i} d={`M126 ${rowY(i)+54}H${126+(310-126)*p}`}
        fill="none" stroke="currentColor" strokeWidth="4" opacity={p}/>)}
    </svg>
    <Reveal at={rootAt} time={time} className="tree-root">{root}</Reveal>
    {branches.map((branch,i) => <div className="tree-row" key={branch.text} style={{top:rowY(i)}}>
      <Reveal at={branch.at+.055} time={time} className="tree-card">
        <b>{branch.text}</b>{branch.hint && <small>{branch.hint}</small>}
        {i === 1 && detail && <Reveal at={detail.at} time={time} className="tree-detail">{detail.text}</Reveal>}
      </Reveal>
    </div>)}
  </div>;
}

function Board({scene, time}: {scene: Scene; time: number}) {
  const elements = scene.props.elements as Element[];
  const get = (i: number) => elements[i];
  const item = (i: number, className = 'tile', label?: React.ReactNode) => {
    const e = get(i);
    return e && <Reveal key={i} time={time} at={e.at} className={className}>
      {label}<b>{e.text}</b>{e.hint && <small>{e.hint}</small>}
    </Reveal>;
  };
  const split = (i: number, className = 'chips') => {
    const e = get(i);
    return e && <Reveal at={e.at} time={time} className={className}>
      {e.text.split('|').map((x, k) => <b key={x}>{(className === 'numbered') && <em>0{k+1}</em>}{x}</b>)}
    </Reveal>;
  };
  const all = (style: string, indices = elements.map((_, i) => i)) => indices.map(i => item(i, style));
  switch (scene.type) {
    case 'Scope':
      return <div className="scope"><div className="reticle" />{item(0, 'tag')}</div>;
    case 'Divider':
      return <div className="divider"><div className="dash" /><span className="sign">≠</span>{item(0, 'tile accent')}</div>;
    case 'Dual':
      return <><div className="duo">{item(0, 'tile', <em>01</em>)}{item(1, 'tile', <em>02</em>)}</div>{item(2, 'callout')}</>;
    case 'Growth':
      return <div className="growth">{item(0, 'data-label')}<svg viewBox="0 0 880 180" width="880" height="180">
        <path d="M15 145H860" stroke="#c2d0cd" strokeWidth="2"/>
        <path d="M100 135L791 24M730 13L791 24L768 84" pathLength="1" fill="none" stroke="#2b766e"
          strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1-ease((time-get(1).at)/.68)}/>
      </svg>{item(1, 'metric')}</div>;
    case 'Receipt':
      return <div className="receipt">{item(0, 'data-label')}{item(1, 'metric')}</div>;
    case 'Relay':
      return <div className="relay">{item(0)}<span>→</span>{item(1, 'tile accent')}</div>;
    case 'Fork':
      return <StepTree root={scene.props.rootLabel ?? plan.meta.brand} rootAt={scene.start} branches={elements} time={time}/>;
    case 'Lenses':
      return <div className="lenses">{elements.map((_,i)=>item(i,'lens',<i />))}</div>;
    case 'IndexCards':
      return split(0, 'numbered');
    case 'Catalog':
      return <>{item(0, 'catalog-label')}{split(1, 'tabs')}</>;
    case 'Equality':
      return <div className="equality"><span>≠</span>{item(0, 'tile accent')}</div>;
    case 'Grid':
      return <><div className="grid">{split(0, 'grid-three')}{item(1,'tile')}</div>{item(2,'callout')}</>;
    case 'Door':
      return <div className="door"><i />{item(0, 'tile')}</div>;
    case 'Schedule':
      return <div className="schedule">{elements.map((_,i)=>item(i,'station',<em>0{i+1}</em>))}</div>;
    case 'QuoteFrame':
      return <div className="quote-frame">{all('tag')}</div>;
    case 'Route':
      return <StepTree root={get(0).text} rootAt={get(0).at} branches={[get(1),get(2),get(4)]}
        detail={get(3)} time={time}/>;
    case 'Bridge':
      return <div className="bridge"><b>先想清楚家庭目标</b><i />{split(0,'chips')}</div>;
    case 'Region':
      return <div className="region"><div>云南</div>{split(0,'chips')}</div>;
    case 'Focus':
      return <div className="focus">{item(0,'strike')}{item(1,'tag')}</div>;
    case 'Range':
      return <div className="range"><div className="duo">{all('tile')}</div><div className="scale" /><b>结合个体判断</b></div>;
    case 'Gates':
      return <div className="gates">{elements.slice(0,3).map((_,i)=>item(i,'gate',<em>{i+1}</em>))}{item(3,'callout')}</div>;
    case 'Balance':
      return <div className="balance">{split(0,'chips')}<div /><i /></div>;
    case 'Form':
      return <div className="form">{item(0,'field')}{item(1,'field')}{item(2,'callout')}</div>;
    case 'Signoff':
      return <div className="signoff">{all('tag')}</div>;
    default:
      throw new Error(`Missing scene renderer: ${scene.type}`);
  }
}

function Portrait() {
  const frame = useCurrentFrame();
  const time = frame / plan.meta.fps;
  const i = Math.max(0, plan.scenes.findLastIndex(s => s.start <= time));
  const scene = plan.scenes[i];
  const p = ease((time - scene.start) / .24);
  const isOpening = time < lessonStart;
  const isClosing = time >= conclusionStart;
  const nextBox = isOpening ? openingBox : isClosing ? closingBox : lessonBox;
  const fromBox = isOpening ? [119,648,842,1009] : isClosing ? lessonBox : openingBox;
  const movement = isOpening ? ease(time / 1.06)
    : ease((time - (isClosing ? conclusionStart : lessonStart)) / .72);
  const [left, top, width, height] = fromBox.map((a,k)=>a+(nextBox[k]-a)*movement);
  const subtitle = captions.find(c=>c.start <= time && time < c.end);
  return <WithGlobalTimeline brand={plan.meta.brand} chapters={plan.chapters}>
    <AbsoluteFill className="canvas knowledge">
      <div className="texture" />
      <section key={scene.id} className={`visual ${isOpening ? 'knowledge-open' : isClosing ? 'knowledge-close' : 'knowledge-board'} kind-${scene.type}`}
        style={{opacity:i===0 ? 1 : .7+.3*p, transform:`translateY(${i===0 ? 0 : 9*(1-p)}px)`}}>
        <span className="eyebrow">{plan.chapters.findLast(c=>c.at<=time)?.label ?? '误区'}</span>
        <h1 style={i === 0 ? {transform:`translateX(${17*(1-movement)}px)`} : undefined}>{scene.props.headline}</h1>
        <Board scene={scene} time={time}/>
      </section>
      <div className="portrait" style={{left, top, width, height,
        borderRadius: 34}}>
        <OffthreadVideo src={staticFile(media)} muted style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 67%'}} />
      </div>
      {subtitle && <div className="subtitle">{subtitle.text.split('\n').map((line,j)=><div key={j}><span>{line}</span></div>)}</div>}
    </AbsoluteFill>
  </WithGlobalTimeline>;
}

registerRoot(() => <Composition id="KnowledgePortrait" component={Portrait} width={1080} height={1920}
  fps={plan.meta.fps} durationInFrames={plan.meta.frames}/>);
