import semantic from './jin-semantics.cjs'
import fs from 'node:fs'
import path from 'node:path'
export function checkJin(plan,root,inputCues) {
 const {meta:m,scenes,chapters}=plan
 const cues=inputCues??JSON.parse(fs.readFileSync(path.join(root,'plan/cues.json'),'utf8'))
 const errors=[],warnings=[],checks=(v,x)=>{if(!v)errors.push(x)}
 checks(m.style===3&&m.fps>0&&m.duration>0&&m.cropY>=0&&m.cropY<=872,'JIN timing or crop')
 checks(/^[\w.-]+\.mp4$/.test(m.video),'Local video filename')
 checks(scenes.length&&cues.length&&chapters.length&&chapters.length<=8,'Missing input or excessive chapters')
 checks(chapters[0].at===0&&chapters.every((c,i)=>c.label&&c.at<m.duration&&(!i||c.at>chapters[i-1].at)),'Chapter order')
 let end=0
 for(const c of cues){
 checks(c.start>=end-.001&&c.end>c.start&&c.end<=m.duration+.034&&c.text.trim()&&(!c.focus||c.text.includes(c.focus)),'Caption timing or keyword '+c.start)
 const lines=c.text.split('\n')
 checks(lines.length<=2&&lines.every(l=>l.length<=22),'Long caption '+c.start)
 end=c.end
 }
 end=0
 const types={lesson:100,live:100,decision:5,job:5,track:5,compare:5,flow:4,loop:3,branch:4,split:4,ratio:4,evidence:5,outro:1}
 const slides=scenes.filter(s=>!['live','outro'].includes(s.type))
 const total=slides.reduce((v,s)=>v+s.end-s.start,0)
 const rows=slides.filter(s=>['job','decision','evidence','compare','track','flow','split'].includes(s.type)).reduce((v,s)=>v+s.end-s.start,0)
 const ids=new Set()
 if(total&&rows/total>.3)warnings.push('普通文字列表与双栏超过图解时长的 30%，检查能否改为演示')
 if(m.jinVersion===2&&slides.length&&!slides.some(s=>s.type==='lesson'))warnings.push('缺少语义动画，请确认是否为纯口播或指定的例外')
 for(const [i,s] of scenes.entries()){
 checks(s.id&&!ids.has(s.id),'Duplicate or missing scene id '+s.id);ids.add(s.id)
 const events=semantic.validate(s,chapters,errors,warnings)
 const prevScene=scenes[i-1]
 if(s.type==='lesson'&&prevScene?.type==='lesson'&&s.tip===prevScene.tip&&s.note===prevScene.note)warnings.push(s.id+' · 相邻图解结论完全相同')
 checks(Math.abs(s.start-end)<.001&&s.end>s.start&&s.title&&s.tag,'Missing title or broken timeline '+s.id)
 checks(Object.hasOwn(types,s.type)&&s.items.length<=types[s.type]&&s.items.length>0,'Layout count '+s.id)
 if(['split','ratio','branch'].includes(s.type)) checks(s.items.length>=2,'Missing pair '+s.id)
 if(s.type==='ratio') checks(s.items[0].value>0&&s.items[1].value>0&&s.items[0].value+s.items[1].value===100,'Ratio '+s.id)
 if(!['live','outro','lesson'].includes(s.type))checks(s.note&&s.items.some(b=>b.detail),'Missing explanation '+s.id)
 const keys=new Set()
 let prev=s.start
 for(const x of s.items){
 checks(x.at>=prev&&x.at<s.end&&x.title,'Invalid action '+s.id+' '+x.title)
 checks(!keys.has(x.title+x.detail),'Repeated item '+s.id)
 keys.add(x.title+x.detail)
 if(s.type!=='lesson'&&x.at-prev>5.04)warnings.push([s.id,prev,x.at])
 prev=x.at
 }
 if(s.update){checks(s.update.at>=prev&&s.update.at<s.end&&s.update.note,'Note timing '+s.id);if(s.update.at-prev>5.04)warnings.push([s.id,prev,s.update.at]);prev=s.update.at}
 if(s.type==='lesson'){prev=s.start;for(const e of events){if(e.at-prev>5.04)warnings.push([s.id,prev,e.at]);prev=e.at}}
 if(s.end-prev>5.04)warnings.push([s.id,prev,s.end])
 if(s.end-prev<.65)warnings.push('Short final hold '+s.id)
 end=s.end
 }
 checks(Math.abs(m.duration-end)<.001,'Duration')
 const report={errors,warnings,lessons:slides.filter(s=>s.type==='lesson').length,graphicSeconds:+total.toFixed(2),textSeconds:+rows.toFixed(2),scenes:scenes.length,cues:cues.length,chapters:chapters.length,duration:end}
 fs.mkdirSync(path.join(root,'qa'),{recursive:true})
 fs.writeFileSync(path.join(root,'qa/jin-style.json'),JSON.stringify(report,null,2))
 if(errors.length)throw Error(errors.join('\n'))
 console.log('JIN plan checked',report)
}
