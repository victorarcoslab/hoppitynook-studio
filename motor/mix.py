import json,numpy as np,soundfile as sf
sr=48000
import scipy.signal as ss
n,sr0=sf.read("narr.wav"); n=ss.resample_poly(n,2,1).astype(np.float32)
wd=json.load(open("words.json"))  # tempos das palavras (audio.py); dur=wd["dur"]; N=int(dur*sr)+sr//2
first={}
for s,a,b in wd["words"]: first.setdefault(s,a)
K=max(first)+1
start=[0 if i==0 else max(0,first[i]-.06) for i in range(K)]
end=[start[i+1] if i+1<K else dur for i in range(K)]
rng=np.random.default_rng(3)
def pop(big=1.0):
    L=int(sr*(.22+.25*(big>1))); t=np.arange(L)/sr
    f=np.linspace(900/big,160/big,L); tone=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*22/big)
    noise=rng.standard_normal(L)*np.exp(-t*60); 
    b,a=ss.butter(2,[300/(sr/2),5000/(sr/2)],'band'); noise=ss.lfilter(b,a,noise)
    return (tone*.8+noise*.7)*min(1.0,.55+.2*big)
def rumble(L):
    L=int(sr*L); x=rng.standard_normal(L); b,a=ss.butter(2,90/(sr/2)); x=ss.lfilter(b,a,x)*8
    env=np.minimum(1,np.arange(L)/(sr*.1))*np.minimum(1,(L-np.arange(L))/(sr*.25)); return x*env*.6
def whoosh(L):
    L=int(sr*L); x=rng.standard_normal(L); t=np.arange(L)/L
    out=np.zeros(L); 
    b,a=ss.butter(2,[500/(sr/2),2500/(sr/2)],'band'); out=ss.lfilter(b,a,x)*np.sin(np.pi*t)**2
    return out*.5
sfx=np.zeros(N,np.float32)
def put(x,t):
    i=int(t*sr); x=x[:max(0,N-i)]; sfx[i:i+len(x)]+=x
for sh,off,big in [(2,.1,1),(3,.95,1),(5,.15,.7),(6,.05,2),(8,.05,2),(16,.08,.8),(17,.08,1),(18,.3,1.2),(28,.04,.7),(31,.03,.7),(43,.03,2.2)]: put(pop(big),start[sh]+off)
d37=end[37]-start[37]; put(pop(2.5),start[37]+d37*.7); put(rumble(d37*.75),start[37])
put(whoosh(1.2),start[39]); put(whoosh(.8),start[4]); put(whoosh(.8),start[9])
# music: playful pluck loop
bpm=116; beat=60/bpm
def note(f,L,amp=1,dec=7):
    t=np.arange(int(sr*L))/sr; return amp*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*12)+.15*np.sin(6*np.pi*f*t)*np.exp(-t*20))*np.exp(-t*dec)*np.minimum(1,t*400)
mid=lambda m:440*2**((m-69)/12)
chords=[[60,64,67],[57,60,64],[65,69,72],[67,71,74]]
mel=[[72,None,76,79,None,76,72,74],[72,None,76,81,None,79,76,None],[77,None,81,84,None,81,77,79],[79,None,83,86,None,83,79,None]]
mus=np.zeros(N+sr*2,np.float32)
bar=0;t=0
while t<dur+.5:
    c=chords[bar%4]; m=mel[bar%4]
    for k in range(8):
        tt=t+k*beat/2; i=int(tt*sr)
        if k%2==0:
            x=note(mid(c[0]-24),beat*.9,.9,5); mus[i:i+len(x)]+=x
        if k%2==1:
            for nn in c: x=note(mid(nn),beat*.45,.28,14); mus[i:i+len(x)]+=x
        if m[k]:
            x=note(mid(m[k]),beat*.9,.5,8); mus[i:i+len(x)]+=x
    t+=beat*4;bar+=1
mus=mus[:N]; mus/=np.abs(mus).max()
nn=np.zeros(N,np.float32); nn[:len(n)]=n[:N]; nn/=np.abs(nn).max()
mixd=nn*.9+mus*.07+sfx*.33
fade=int(sr*.4); mixd[-fade:]*=np.linspace(1,0,fade)
mixd=np.tanh(mixd*1.5)/np.tanh(1.5)*.97
sf.write("mix.wav",np.stack([mixd,mixd],1),sr)
print(dur)
