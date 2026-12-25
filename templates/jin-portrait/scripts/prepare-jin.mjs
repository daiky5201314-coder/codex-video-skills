import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {checkJin} from './check-jin-style.mjs'
import semantic from './jin-semantics.cjs'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const [video,srt,storyboard,highlights]=process.argv.slice(2)
if(!storyboard)throw Error('prepare-jin.mjs rough.mp4 final.srt storyboard.json [highlights.json]')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const json=f=>JSON.parse(read(f))
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',video]))
const v=probe.streams.find(x=>x.codec_type==='video')
if(v.width!==1080||v.height!==1920||probe.streams.filter(x=>x.codec_type==='audio').length!==1)throw Error('Need 1080x1920 and one rough audio stream')
const plan=json(storyboard), fps=plan.meta?.fps??30
const duration=Math.round(Number(v.duration||probe.format.duration)*fps)/fps
if(plan.meta?.style!=null&&plan.meta.style!==3)throw Error('Use the selected original style workflow')
plan.meta={cropY:320,...plan.meta,style:3,jinVersion:2,video:'rough.mp4',fps,duration}
const focus=highlights?json(highlights):[]
function time(s){
 const [h,m,z]=s.replace(',','.').split(':').map(Number)
 return Math.round((h*3600+m*60+z)*1000)/1000
}
const cues=read(srt).replace(/\r/g,'').trim().split(/\n\s*\n/).map((block,i)=>{
 const [id,line,...lines]=block.split('\n')
 const match=line.match(/^(\d+:\d+:\d+[,\.]\d+)\s+-->\s+(\d+:\d+:\d+[,\.]\d+)$/)
 if(!match||!lines.length||!/^\d+$/.test(id))throw Error('Bad SRT '+id)
 return {start:time(match[1]),end:time(match[2]),text:lines.join('\n'),focus:focus[i]?.focus??focus[i]??''}
})
if(highlights&&focus.length!==cues.length)throw Error('Check highlights against the final SRT')
for(const s of plan.scenes){
 if(s.type==='lesson'&&!s.motionBeats)s.motionBeats=s.items.map(a=>({time:a.at,kind:'materialize',action:a.title}))
}
const out=f=>path.join(root,f)
for(const f of ['public/rough.mp4','plan/plan.json','plan/cues.json','plan/captions.srt'])if(fs.existsSync(out(f)))throw Error('Use a fresh job: '+f)
for(const dir of ['public','plan','qa','out','tmp'])fs.mkdirSync(out(dir),{recursive:true})
checkJin(plan,root,cues)
fs.writeFileSync(out('plan/cues.json'),JSON.stringify(cues,null,2),{flag:'wx'})
fs.writeFileSync(out('plan/plan.json'),JSON.stringify(plan,null,2),{flag:'wx'})
fs.copyFileSync(video,out('public/rough.mp4'),fs.constants.COPYFILE_EXCL)
fs.copyFileSync(srt,out('plan/captions.srt'),fs.constants.COPYFILE_EXCL)
const record=(file,lines)=>{
 const dest=out('plan/'+file+'.md')
 if(!fs.existsSync(dest))fs.writeFileSync(dest,lines.join('\n\n')+'\n',{flag:'wx'})
}
record('analysis',['# 风格 3 V2 · 讲解关系',...plan.scenes.map(s=>
 '## '+s.id+'  '+s.title+'\n\n'+[s.relation,s.takeaway,s.source].filter(Boolean).join('\n\n'))])
record('design',['# 风格 3 V2 · 剪后分镜',plan.chapters.map(ch=>ch.label).join(' → '),
 ...plan.scenes.map(s=>'## '+s.start+'–'+s.end+' 秒　'+(s.graphic?.kind||s.type)+'　'+s.title+'\n\n'+
 semantic.beats(s,plan.chapters.length).map(x=>'- '+x.at+' 秒　'+x.title).join('\n'))])
