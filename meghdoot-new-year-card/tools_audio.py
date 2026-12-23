# Trims "Ramp It Up" (120 BPM) so its drop lands at 12.0 s, and makes the firework sounds.  usage: python tools_audio.py music.mp3
import sys,subprocess,wave,numpy as np
from pathlib import Path
O=Path(__file__).parent/'public/audio'; sr=48000; rng=np.random.default_rng(7)
def wav(n,x):
    x=np.clip(x,-1,1); w=wave.open(str(O/n),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
m=np.abs(x).max(1); w=m[int(15.8*sr):int(16.4*sr)]; drop=15.8+np.argmax(w>.6*w.max())/sr   # the first big hit
y=x[int((drop-12-.004)*sr):][:21*sr].copy(); n=len(y); t=np.arange(n)/sr
y*=np.interp(t,[0,11.7,11.98,21],[1.75,1.75,1,1])[:,None]           # lift the quiet opening a little
y[:int(.3*sr)]*=np.linspace(0,1,int(.3*sr))[:,None]; q=int(1.8*sr); y[-q:]*=(np.cos(np.linspace(0,np.pi,q))*.5+.5)[:,None]
wav('music.wav',y/np.abs(y).max()*.85)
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
print('drop',drop,'seconds',n/sr)
