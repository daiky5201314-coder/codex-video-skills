// Shared by the preflight, frame sampler and proof-sheet generator.
const present=x=>typeof x==='string'&&x.trim().length>0
const inRange=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
const icons='school book bed bowl doc cross cap check test math science lock cal run'.split(' ')
function beats(s,count=0){
 const out=[]
 const push=(at,duration,title)=>{if(at!=null)out.push({at,duration,title})}
 const g=s.graphic||{}
 for(const x of s.items){
  push(x.at,x.duration??(s.type==='live'?0:s.type==='lesson'?.65:.3),x.title)
  if(x.cells)for(const a of x.cells)push(a.at,a.duration??.65,a.text)
  if(g.kind==='limit')push(x.resultAt??Math.max(x.at+(x.duration??.65),g.baseAt??s.start),.32,x.title+' · 结果')
 }
 for(const a of s.notes||[])push(a.at,0,a.words)
 if(s.update)push(s.update.at,0,s.update.note)
 if(s.overview){
  push(s.overview.at,Math.max(0,count-1)*.12+.25,s.overview.title)
  push(s.overview.end,0,'回到讲师')
 }
 if(s.result)push(s.result.at,.32,s.result.text)
 for(const [key,d] of Object.entries({baseAt:.32,passAt:.01,valueAt:.32,spanAt:.9,loopAt:.32,riseAt:.52}))push(g[key],d,key)
 if(g.kind==='custom')for(const x of s.motionBeats||[])push(x.time,x.duration??.65,x.action)
 return out.sort((a,b)=>a.at-b.at)
}
function validate(s,chapters,errors,warnings){
 const check=(v,m)=>{if(!v)errors.push(s.id+' · '+m)}
 const g=s.graphic||{},xs=s.items,n=xs.length
 const events=beats(s,chapters.length)
 for(const x of events){
  check(Number.isFinite(x.at)&&x.at>=s.start&&x.at<s.end&&Number.isFinite(x.duration)&&x.duration>=0&&present(x.title),'动作时间或内容无效 '+x.at)
 }
 if(s.overview)check(s.type==='live'&&s.overview.end>=s.overview.at+.12*(chapters.length-1)+.55,'章节总览时长或位置错误')
 if(s.type!=='lesson')return events
 const opts={count:[2,2],limit:[2,2],calendar:[2,2],path:[3,3],parts:[2,4],ring:[2,2],matrix:[2,4],network:[3,4],recap:[3,6],route:[2,4],custom:[1,100]}
 if(!Object.hasOwn(opts,g.kind)||!inRange(n,...opts[g.kind])){check(false,'图解类型或条目数量无效');return events}
 check(present(s.tip)&&present(s.note),'缺少针对本段的结论标签或要点')
 check(present(s.relation)&&present(s.takeaway),'需要写明关系和观众应该理解的结论')
 check(!s.result||Number.isFinite(s.result.at)&&present(s.result.text),'结论揭示缺少时间或文案')
 if(s.result)check(s.result.at>=xs.at(-1).at,'结论早于最后一个对象')
 for(const a of xs)if(a.icon)check(icons.includes(a.icon),'未知图标 '+a.icon)
 for(const [i,x] of (s.notes||[]).entries())check((!i||x.at>s.notes[i-1].at)&&present(x.words),'结论切换顺序或内容无效')
 for(const msg of [s.note,...(s.notes||[]).map(x=>x.words)]){
  if(!present(msg))continue
  check(msg.split('|').length<=3,'结论超过三行')
  if(msg.split('|').some(l=>l.length>16))warnings.push(s.id+' · 结论过长，建议缩句')
 }
 const [a,b,c]=xs
 switch(g.kind){
 case 'count':{
  const cols=g.columns??10
  check(inRange(cols,3,16)&&inRange(a.value,1,cols*6)&&inRange(b.value,1,cols*2),'数量格必须为正整数且在画布容量内')
  break
 }
 case 'limit':
  check(present(g.baseline)&&Number.isFinite(g.base)&&xs.every(x=>Number.isFinite(x.value)&&x.value>0),'必须提供共同基准与两个正降幅')
  check(Math.min(a.value,b.value)/Math.max(a.value,b.value)>=.42,'两个降幅差距大，请改用专门刻度以避免重叠')
  xs.forEach(x=>check(x.resultAt==null||x.resultAt>=Math.max(g.baseAt??s.start,x.at),'计算结果早于演示基准或降幅'))
  break
 case 'calendar':
  check(validDate(a.date)&&validDate(b.date)&&a.date<b.date&&a.date.slice(0,7)===b.date.slice(0,7),'日历需要同月两个有效递增日期，跨月请用独立时间线')
  check(g.spanAt>=b.at,'日期跨度不能提前出现')
  break
 case 'path':
  check(inRange(a.value,1,6)&&inRange(c.value,1,6)&&b.at<g.passAt&&g.passAt<=c.at,'必须按阶段、条件、通过、下一阶段推进')
  break
 case 'parts':
  check(present(g.label)&&present(g.total)&&xs.every(x=>x.icon),'构成图需要总量、口径和分项图标')
  if(g.valueAt!=null)check(g.valueAt<=a.at,'总量应先于分项出现')
  break
 case 'ring':
  check(present(g.label)&&xs.every(x=>Number.isFinite(x.value)&&x.value>0)&&Math.abs(a.value+b.value-100)<1e-6,'环图两项需同一口径且合计 100%')
  break
 case 'matrix':
  check(Array.isArray(g.headings)&&inRange(g.headings.length,2,3)&&g.headings.every(present)&&xs.every(x=>Array.isArray(x.cells)&&x.cells.length===g.headings.length-1&&x.cells.every(y=>y.at>=x.at&&present(y.text)&&y.text.split('|').length<=2)),'矩阵行列数量或单元格时间无效')
  break
 case 'network':case 'route':check(present(g.label),'缺少关系主题');break
 case 'recap':check(xs.every(x=>x.icon),'总览每项需有图标');break
 case 'custom':check(s.motionBeats?.length&&s.motionBeats.every(x=>Number.isFinite(x.time)&&x.duration>0&&present(x.action)),'定制动画须声明每个运动区间');break
 }
 const finish=Math.max(...events.map(x=>x.at+x.duration))
 if(finish>s.end+.04)check(false,'动画超过分镜边界')
 else if(s.end-finish<1.45)warnings.push(s.id+' · 完整图停留不足 1.45 秒')
 return events
}
function frameSet(plan,cues){
 const {fps,duration}=plan.meta,frames=Math.round(fps*duration),events=new Set([0,frames-1])
 const add=f=>{if(f>=0&&f<frames)events.add(f)}
 const tick=t=>Math.ceil(t*fps-1e-6)
 for(const c of cues){add(tick(c.start));add(tick(c.end))}
 for(const c of plan.chapters)add(tick(c.at))
 for(const s of plan.scenes){
  add(tick(s.start))
  for(const a of beats(s,plan.chapters.length)){
   for(let f=tick(a.at);f<=tick(a.at+a.duration)&&f<tick(s.end);f++)add(f)
  }
 }
 return [...events].sort((a,b)=>a-b)
}
module.exports={beats,validate,frameSet}
