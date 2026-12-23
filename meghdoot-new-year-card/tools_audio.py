# Cuts "Hollidays" (108 BPM) to the story and makes the firework and sparkle sounds.  usage: python tools_audio.py music.mp3
import sys,subprocess,wave,numpy as np
from pathlib import Path
O=Path(__file__).parent/'public/audio'; sr=48000; rng=np.random.default_rng(7)
def wav(n,x):
    x=np.clip(x,-1,1); w=wave.open(str(O/n),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
bar=240/108.02; o=.305; pre=.012
def cut(a,b): return x[int((o+a*bar-pre)*sr):int((o+b*bar)*sr)].copy()
f=int(pre*sr); up=np.linspace(0,1,f)[:,None]
A=cut(6,11); B=cut(15,19); A[-f:]*=1-up; B[:f]*=up
y=np.concatenate([A[:-f],A[-f:]+B[:f],B[f:]])[f:]
T=int((8*bar+2.0)*sr); y=y[:T]; q=int(2.0*sr); y[-q:]*=(np.cos(np.linspace(0,np.pi,q))*.5+.5)[:,None]
y[:int(.25*sr)]*=np.linspace(0,1,int(.25*sr))[:,None]
n=len(y); g=np.interp(np.arange(n)/sr,[0,1.6*bar,2*bar,n/sr],[1.7,1.7,1,1]); y=y*g[:,None]; wav('music.wav',y/np.abs(y).max()*.8)
def lp(x,k): 
    X=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/sr); return np.fft.irfft(X/(1+(fr/k)**4),len(x))
def boom(seed,d=1.8):
    r=np.random.default_rng(seed); t=np.arange(int(d*sr))/sr; b=np.sin(2*np.pi*(48*t+18*(1-np.exp(-t*14))/14))*np.exp(-t*7)+lp(r.normal(size=len(t)),420)*2.2*np.exp(-t*6)
    c=np.zeros_like(t)
    for _ in range(150):
        i=int((.16+r.beta(1.3,2.4)*1.3)*sr); L=int(r.uniform(.002,.008)*sr); 
        if i+L<len(c): c[i:i+L]+=r.normal(size=L)*np.exp(-np.arange(L)/(L/4))*r.uniform(.05,.28)*np.exp(-i/sr*1.2)
    p=r.uniform(-.4,.4); s=np.stack([b*.8+c*(1-p),b*.8+c*(1+p)],1); return s/np.abs(s).max()*.8
wav('firework1.wav',boom(1)); wav('firework2.wav',boom(5))
t=np.arange(int(2.2*sr))/sr; s=np.zeros((len(t),2))
for i,fq in enumerate([1318.5,1568,1975.5,2637,3136,3951]): # sparkle, in the key of the notes around it
    d=i*.055; u=np.clip(t-d,0,None); v=(t>=d)*np.sin(2*np.pi*fq*u)*np.exp(-u*4.2)*(1-np.exp(-u*900)); s+=np.stack([v*(1-i*.08),v*(.6+i*.08)],1)
wav('sparkle.wav',s/np.abs(s).max()*.6)
print('seconds',round(n/sr,2),'bar frames',bar*30)
