import os,json,re,sys,numpy as np,soundfile as sf,difflib
from kokoro_onnx import Kokoro
V=sys.argv[1] if len(sys.argv)>1 else ST.get("voz","am_puck"); SP=float(sys.argv[2]) if len(sys.argv)>2 else 1.2
ST=json.load(open("story.json")); says=ST["says"]
full=" ".join(s.replace("*","") for s in says)
sents=re.findall(r'[^.?!]+[.?!]+"?',full)
k=Kokoro(os.environ.get("KOKORO_DIR","assets")+"/kokoro.onnx",os.environ.get("KOKORO_DIR","assets")+"/voices.bin")
out=[];sr=24000
for s in sents:
    a,sr=k.create(s.strip(),voice=V,speed=SP,lang="en-us")
    # trim silence
    idx=np.where(np.abs(a)>0.01)[0]; a=a[max(0,idx[0]-600):idx[-1]+1500]
    out+=[a,np.zeros(int(sr*0.13),dtype=np.float32)]
a=np.concatenate([np.zeros(int(sr*0.15),dtype=np.float32)]+out+[np.zeros(sr//2,dtype=np.float32)])
sf.write("narr.wav",a,sr)
print("dur",len(a)/sr)
from faster_whisper import WhisperModel
import scipy.signal as ss
a16=ss.resample_poly(a,2,3).astype(np.float32)
m=WhisperModel("small.en",compute_type="int8",cpu_threads=4)
segs,_=m.transcribe(a16,word_timestamps=True)
W=[(w.start,w.end,re.sub(r"[^a-z0-9']","",w.word.lower())) for s in segs for w in s.words]
W=[w for w in W if w[2]]
script=[]  # (shot, word)
for i,s in enumerate(says):
    for w in s.replace("*","").split(): script.append((i,re.sub(r"[^a-z0-9']","",w.lower())))
sm=difflib.SequenceMatcher(None,[w for _,w in script],[w[2] for w in W],autojunk=False)
t=[None]*len(script)
for b in sm.get_matching_blocks():
    for j in range(b.size): t[b.a+j]=(W[b.b+j][0],W[b.b+j][1])
miss=sum(x is None for x in t)
# interpolate
for i in range(len(t)):
    if t[i] is None:
        p=i-1
        while p>=0 and t[p] is None:p-=1
        n=i+1
        while n<len(t) and t[n] is None:n+=1
        a0=t[p][1] if p>=0 else 0; b0=t[n][0] if n<len(t) else len(a)/sr
        cnt=n-p-1; kk=i-p-1; d=(b0-a0)/cnt
        t[i]=(a0+kk*d,a0+(kk+1)*d)
json.dump({"dur":len(a)/sr,"words":[[script[i][0],t[i][0],t[i][1]] for i in range(len(t))]},open("words.json","w"))
print("words",len(script),"missed",miss)
