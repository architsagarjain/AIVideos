"""Music + effects, timed from the same beat numbers as the picture."""
import subprocess,numpy as np,wave
SR=44100
def rd(p,ss=0,t=None): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-i',p]+(['-t',str(t)] if t else [])+['-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def build(out='export/express-cranes-new-year-2027.mp4'):
    import build as b
    T=b.TOTAL/b.FPS; n=int(T*SR); D=b.DROP/b.FPS; m=rd('assets/music-its-love.mp3',b.MUSIC-D,T+.1)[:n]; t=np.arange(n)/SR
    m*=np.interp(t,[0,.25,D-.03,D,T-1.6,T],[0,1.35,1.35,1,1,0])[:,None]; fx=np.zeros((n,2),np.float32); rng=np.random.default_rng(3)
    def add(x,at,g):
        i=int(at*SR); x=x[:n-i]; fx[i:i+len(x)]+=(x[:,None] if x.ndim==1 else x)*g
    def env(d,k): u=np.arange(int(d*SR))/SR; return u,np.exp(-u*k)
    def thud(f=62,d=.5): u,e=env(d,11); return np.sin(2*np.pi*(f*u+16*(1-np.exp(-u*30))/30*3))*e+rng.normal(0,.35,len(u))*np.exp(-u*55)
    def tick(): u,e=env(.09,70); return (np.sin(2*np.pi*1650*u)*.5+rng.normal(0,.3,len(u)))*e
    for f,*_ in b.G_L: add(tick(),(f+1)/b.FPS,.10); 
    add(thud(78),(b.B(13.5)+5)/b.FPS,.42); add(rd('assets/whoosh.wav'),D-.16,.42); add(thud(48,.9),D,.38)
    for *_,k in b.FL[:-1]: add(thud(70,.28),(b.FLEET+b.B(k))/b.FPS,.13)
    x=m+fx; w=wave.open('out/mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x*.7,-1,1)*32767).astype('<i2').tobytes()); w.close()
    open('out/list.txt','w').write(''.join(f"file 'c{i}.mp4'\n" for i in range(12)))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','out/list.txt','-i','out/mix.wav','-af','volume=0.3dB,alimiter=limit=0.8:level=false','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','-t',f'{T:.4f}',out],check=True)
