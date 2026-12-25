// Both Remotion and the local FFmpeg export render the same TSX scene tree.
const fs=require('fs'), path=require('path'), {execFileSync}=require('child_process')
const root=path.join(__dirname,'..')
process.chdir(root)
process.env.TEMP=process.env.TMP=path.join(root,'tmp')
execFileSync(process.execPath,['scripts/skill-render-preflight.mjs'],{stdio:'inherit'})
const sharp=require('sharp')
const React=require('react'), {renderToStaticMarkup}=require('react-dom/server')
const opts={bundle:true,platform:'node',packages:'external',format:'cjs',logLevel:'error'}
require('esbuild').buildSync({...opts,entryPoints:['src/jin/Frame.tsx'],outfile:'tmp/frame.cjs'})
const {Frame}=require('../tmp/frame.cjs')
const plan=require('../plan/plan.json'),cues=require('../plan/cues.json')
const {fps,duration,cropY,video}=plan.meta,src='public/'+video
const {frameSet}=require('./jin-semantics.cjs')
const frameset=frameSet(plan,cues),frames=Math.round(fps*duration)
const pip=plan.scenes.filter(s=>!['live','outro'].includes(s.type)).map(s=>
 'gte(n,'+Math.ceil(s.start*fps-1e-6)+')*lt(n,'+Math.ceil(s.end*fps-1e-6)+')')
const svg=t=>Buffer.from(renderToStaticMarkup(React.createElement(Frame,{t,plan,cues})))
const run=(args)=>execFileSync('ffmpeg',['-n','-nostdin','-hide_banner','-loglevel','warning',...args],{stdio:'inherit'})
const filter="[0:v]fps="+fps+",split=2[main][face];[face]crop=1080:1048:0:"+cropY+",scale=272:264,setsar=1[small];[1:v]format=yuva420p[g];[main][g]overlay=0:0:repeatlast=1[page];[page][small]overlay=x=654:y=1104:enable='"+(pip.join('+')||'0')+"':shortest=1[out]"
async function render(){
 const mode=process.argv[2]||'layers'
 const name=process.argv[3]||'jin-final'
 if(!/^[a-zA-Z0-9_-]+$/.test(name))throw Error('Output stem')
 const hash=require('crypto').createHash('sha256').update(fs.readFileSync('tmp/frame.cjs')).update(JSON.stringify([plan,cues,frameset])).digest('hex').slice(0,12)
 const dir='tmp/'+hash
 fs.mkdirSync(dir,{recursive:true})
 if(mode==='proof'){
  const folder='qa/'+name
  fs.mkdirSync(folder)
  for(const [i,s] of plan.scenes.entries()){
   const picks=[s.start+.04,(s.start+s.end)/2,s.end-.08]
   if(s.type==='lesson'){
    const last=s.items.at(-1)
    picks.push(last.at-.05,last.at+(last.duration??.65)/2)
   }
   for(const t of picks.filter(t=>t>=s.start&&t<s.end)){
    const stamp=String(Math.round(t*fps)).padStart(6,'0')
    await sharp(svg(t)).resize(540,960).png().toFile(folder+'/'+stamp+'.png')
   }
  }
  console.log('Overlay proofs',folder)
  return
 }
 if(mode==='layers'||mode==='all'){
 let i=0
 async function task(){
 while(i<frameset.length){
 const n=frameset[i++],file=dir+'/'+n+'.png'
 if(!fs.existsSync(file)){
 await sharp(svg(n/fps)).ensureAlpha().png({compressionLevel:2}).toFile(file+'.part')
 fs.renameSync(file+'.part',file)
 }
 if(i%100===0)console.log(i,frameset.length)
 }}
 await Promise.all([task(),task(),task()])
 fs.writeFileSync(dir+'/layers.ffconcat','ffconcat version 1.0\n'+frameset.map((n,i)=>"file '"+n+".png'\noption framerate "+fps+"\nduration "+(((frameset[i+1]??frames)-n)/fps).toFixed(8)).join('\n')+'\n')
 console.log('Layer states',frameset.length,dir)
 if(mode==='layers')return
 }
 if(!['all','preview','final'].includes(mode))throw Error('Use layers, preview, all or final')
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',src]))
 if(info.streams.filter(s=>s.codec_type==='audio').length!==1||Math.abs(+info.format.duration-duration)>.08||!info.streams.some(s=>s.width===1080&&s.height===1920))throw Error('Rough cut clock, audio or dimensions')
 const args=['-stats','-stats_period','15','-i',src,'-f','concat','-safe','0','-i',dir+'/layers.ffconcat','-filter_complex',filter,'-map','[out]','-map','0:a:0','-c:a','copy','-c:v','libx264','-crf','18','-threads','8','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart']
 if(mode==='preview')args.push('-ss',String(Number(process.argv[5]||0)),'-t',String(Number(process.argv[4]||40)))
 run([...args,'out/'+name+'.mp4'])
 if(mode!=='preview')await require('./verify-jin.cjs')(root,'out/'+name+'.mp4')
}
render().catch(e=>{console.error(e);process.exitCode=1})
