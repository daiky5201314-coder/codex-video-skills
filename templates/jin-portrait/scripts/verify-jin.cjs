const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const {createHash}=require('node:crypto')
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',file]))
const audio=file=>execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-'],{encoding:'utf8'}).trim()
async function sha(file){
 const h=createHash('sha256')
 for await(const data of fs.createReadStream(file))h.update(data)
 return h.digest('hex')
}
async function verify(root,file){
 const plan=JSON.parse(fs.readFileSync(path.join(root,'plan/plan.json'),'utf8'))
 const {fps,duration,video}=plan.meta
 const source=path.join(root,'public',video)
 const media=probe(file),pictures=media.streams.filter(s=>s.codec_type==='video'),sounds=media.streams.filter(s=>s.codec_type==='audio')
 const v=pictures[0],a=sounds[0],failures=[]
 if(pictures.length!==1||sounds.length!==1||v.width!==1080||v.height!==1920||v.codec_name!=='h264')failures.push('Check picture dimensions or stream count')
 if(+v?.nb_frames!==Math.round(fps*duration)||Math.abs(+v.duration-duration)>.05||Math.abs(+a?.duration-duration)>.08)failures.push('Check frame count or duration')
 const prefix=path.join(root,'qa',path.basename(file,'.mp4'))
 const log=fs.openSync(prefix+'-decode.log','w')
 try{
  execFileSync('ffmpeg',['-nostdin','-nostats','-xerror','-hide_banner','-i',file,'-vf','blackdetect=d=0.1:pix_th=0.1','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],{stdio:['ignore','ignore',log]})
 } finally {fs.closeSync(log)}
 const text=fs.readFileSync(prefix+'-decode.log','utf8')
 const black=text.match(/black_start:[^\r\n]*/g)||[]
 const loudness=text.match(/I:\s+(-?[\d.]+) LUFS/)?.[1],peak=text.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]
 const sameAudio=audio(source)===audio(file)
 if(!sameAudio)failures.push('Rough audio was changed')
 if(black.length)failures.push('Review black frames')
 const report={duration:+v.duration,frames:+v.nb_frames,sameAudio,black,loudness,peak,failures,sha256:await sha(file)}
 fs.writeFileSync(prefix+'-verified.json',JSON.stringify(report,null,2))
 console.log('JIN output audit',report)
 if(failures.length)throw Error(failures.join(', '))
}
module.exports=verify
if(require.main===module)verify(path.resolve(__dirname,'..'),path.resolve(process.argv[2])).catch(e=>{console.error(e);process.exitCode=1})
