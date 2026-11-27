"""Local ASR, reviewed interval editing and export. Never overwrites output."""
import argparse, json, subprocess, hashlib
import os
from pathlib import Path

def run(args):
    subprocess.run(args, check=True)

def stamp(t):
    ms=round(t*1000); h,ms=divmod(ms,3600000); m,ms=divmod(ms,60000); s,ms=divmod(ms,1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'

p=argparse.ArgumentParser()
p.add_argument('mode',choices=['transcribe','render'])
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--model',default='small')
p.add_argument('--plan',type=Path)
p.add_argument('--captions',type=Path)
a=p.parse_args()
src=a.source.resolve(); out=a.output.resolve()
if not src.is_file(): raise SystemExit('Source missing')
if out.exists(): raise SystemExit('Output already exists; choose a fresh output directory')
out.mkdir(parents=True)
fingerprint=hashlib.sha256(src.read_bytes()).hexdigest()
if a.mode=='transcribe':
    from faster_whisper import WhisperModel
    model=WhisperModel(a.model,device='cpu',compute_type='int8',download_root=os.getenv('VIDEO_SKILLS_MODEL_DIR'))
    segments,info=model.transcribe(str(src),language='zh',word_timestamps=True,vad_filter=True)
    rows=[dict(start=s.start,end=s.end,text=s.text,words=[dict(start=w.start,end=w.end,text=w.word) for w in (s.words or [])]) for s in segments]
    (out/'transcript.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
    (out/'subtitles.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(s["start"])} --> {stamp(s["end"])}\n{s["text"]}' for i,s in enumerate(rows)),encoding='utf-8')
else:
    plan=json.loads(a.plan.read_text(encoding='utf-8')) if a.plan else None
    intervals=plan['keep'] if plan else None
    filters=[]
    if intervals:
        for i,(start,end) in enumerate(intervals):
            if not 0<=start<end: raise ValueError('Invalid interval')
            filters.extend([f'[0:v]trim=start={start}:end={end},setpts=PTS-STARTPTS[v{i}]',f'[0:a]atrim=start={start}:end={end},asetpts=PTS-STARTPTS[a{i}]'])
        filters.append(''.join(f'[v{i}][a{i}]' for i in range(len(intervals)))+f'concat=n={len(intervals)}:v=1:a=1[vbase][abase]')
        vi,ai='[vbase]','[abase]'
    else: vi,ai='[0:v]','[0:a]'
    vf='scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1'
    if a.captions:
        import shutil
        shutil.copy2(a.captions,out/'captions.ass')
        vf+=",ass=filename='captions.ass'"
    filters.extend([vi+vf+'[v]',ai+'afftdn=nf=-25,loudnorm=I=-16:TP=-1.5:LRA=11[a]'])
    (out/'filters.txt').write_text(';'.join(filters),encoding='utf-8')
    subprocess.run(['ffmpeg','-n','-i',str(src),'-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','final.mp4'],cwd=out,check=True)
    (out/'edit-record.json').write_text(json.dumps({'source':str(src),'sha256':fingerprint,'plan':plan,'audio':'afftdn + loudnorm','output':'1080x1920 H264 AAC'},ensure_ascii=False,indent=2),encoding='utf-8')
if hashlib.sha256(src.read_bytes()).hexdigest()!=fingerprint: raise RuntimeError('Source changed')

