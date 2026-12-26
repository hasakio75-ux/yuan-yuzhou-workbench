import json,sys,subprocess as sp,re,math,os
from PIL import Image
import numpy as np
from pathlib import Path
bin=Path(sys.argv[1])
def run(tool,args):
 return sp.check_output([str(bin/(tool+'.exe')),'-v','error','-protocol_whitelist','file','-format_whitelist','mov','-i','input.mp4',*args],stderr=sp.DEVNULL)
info=json.loads(run('ffprobe',['-show_streams','-show_format','-of','json']))
v=next(s for s in info['streams'] if s['codec_type']=='video')
if v['codec_name'] not in ('hevc','h264','av1','mpeg4','vp9','prores'):raise ValueError()
audio=any(s['codec_type']=='audio' for s in info['streams'])
w,h=v['width'],v['height']
if any(int(x.get('rotation',0))%180 for x in v.get('side_data_list',[])):w,h=h,w
duration=float(info['format']['duration'])
if not 0<duration<=1200 or w*h>4096*4096:raise ValueError()
pts=run('ffprobe',['-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0']).decode()
p=np.sort([float(t.split(',')[0]) for t in pts.splitlines() if re.match(r'^-?\d',t)])
if len(p)<2 or len(p)>150000:raise ValueError()
p-=p[0]; delta=np.diff(p);period=float(np.median(delta))
issues=[]
def mark(t,msg,level='check'):
 issues.append(dict(t=round(float(max(0,t)),3),msg=msg,level=level))
for i in np.where(delta>max(.045,period*1.6))[0][:8]:mark(p[i],'帧间隔异常 %.3f 秒，核对变帧率或掉帧'%delta[i])
if min(w,h)<1000:mark(0,'分辨率低于 1K，送审版淘汰','reject')
if not audio:mark(0,'无音轨，确认是否刻意静音')
W,H=(144,256) if w<h else (256,144)
args=[str(bin/'ffmpeg.exe'),'-nostdin','-nostats','-hide_banner','-protocol_whitelist','file','-format_whitelist','mov','-xerror','-i','input.mp4','-map','0:v:0','-vf',f'blackframe=amount=96:threshold=32,freezedetect=n=-55dB:d=0.2,scale={W}:{H}:flags=area,format=rgb24','-fps_mode','passthrough','-f','rawvideo','pipe:1']
if audio:args+=['-map','0:a:0','-af','silencedetect=n=-50dB:d=0.3,ebur128=peak=true:framelog=verbose','-ac','1','-ar','16000','-b:a','64k','-y','voice.mp3']
n=0;prev=None;older=None;cuts=[0];samples=[];last=-20;lastflash=-20
with open('scan.log','wb') as log:
 proc=sp.Popen(args,stdout=sp.PIPE,stderr=log)
 try:
  while True:
   buf=proc.stdout.read(W*H*3)
   if not buf:break
   t=float(p[min(n,len(p)-1)])
   im=np.frombuffer(buf,np.uint8).reshape(H,W,3)
   a=im[::2,::2,1].astype(np.int16)
   diff=0 if prev is None else np.abs(a-prev).mean()
   if older is not None and n<len(p):
    bad=((prev<7)&(a>30)&(older>30)).mean()
    if (bad>.025 or (diff>28 and np.abs(older-a).mean()<9)) and t-lastflash>.25:
     mark(p[n-1],'单帧黑块或闪变，逐帧核对');lastflash=t
   if diff>29 and t-cuts[-1]>.36:cuts.append(t)
   if len(samples)<48 and (t-last>=max(1,duration/30) or (diff>29 and t-last>=max(.5,duration/48))):
    Image.fromarray(im).resize((min(180,w),max(1,round(min(180,w)*h/w))) if w<h and h/w<3 else (256,max(1,min(400,round(256*h/w))))).save(f'{len(samples)}.jpg',quality=90)
    samples.append(round(t,2));last=t
   older,prev=prev,a;n+=1
   if n>150000:raise ValueError()
 finally:
  if proc.stdout:proc.stdout.close()
  if proc.wait()!=0:raise ValueError()
log=Path('scan.log').read_text(errors='replace')
black=[float(x) for x in re.findall(r'pblack:\d+ pts:-?\d+ t:([\d.]+)',log)]
for i,t in enumerate(black):
 if not i or t-black[i-1]>period*1.6:mark(t,'近黑画面，核对是否为转场')
for k,msg in [('freeze_start','疑似定格 ≥0.2 秒'),('silence_start','低于 −50 dB 持续 ≥0.3 秒')]:
 for x in re.findall(k+r': ([0-9.]+)',log)[:10]:mark(float(x),msg)
def value(pattern):
 m=re.findall(pattern,log);return float(m[-1]) if m else None
peak=value(r'Peak:\s+(-?[\d.]+) dBFS')
loud=value(r'I:\s+(-?[\d.]+) LUFS')
if peak!=None and peak>0:mark(0,'真峰值超过 0 dBTP，降低音量并复测','fix')
if n!=len(p):mark(0,'容器帧数与解码帧数不同，需核实')
spans=[(b-a,a) for a,b in zip(cuts,cuts[1:]+[duration]) if b-a>=7]
for length,t in sorted(spans,reverse=True)[:5]:mark(t,'约 %.1f 秒未见明显切换，检查动作与信息变化'%length,'pace')
print(json.dumps(dict(width=w,height=h,duration=duration,frames=n,fps=round(n/duration,2),peak=peak,loud=loud,audio=audio,black=len(black),samples=samples,issues=sorted(issues,key=lambda x:x['t'])[:40])))
