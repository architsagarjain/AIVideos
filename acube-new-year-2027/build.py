# Builds the Acube New Year film from the Flow clip.  usage: python build.py [frame numbers for stills]
import cv2,numpy as np,subprocess,sys,os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__)); os.chdir(D); cv2.setNumThreads(1)
W,H,FPS,TOTAL=1080,1350,24,372
CX,CY,CW,CH=30,128,1020,1122; K=CW/720; ROWS=CH/K       # the picture card inside the brand frame
TAKE=278                                                 # last Flow frame before its own lettering starts
SWAP,LIT=186,204                                         # output frames: cubes let go / sign lights (8.5 s, on the music's drop)
ORANGE=(240,120,0); WARM=(255,247,230)
ease=lambda p:(lambda p:p*p*(3-2*p))(np.clip(p,0,1)); out=lambda p:1-(1-np.clip(p,0,1))**3
seg=lambda f,a,b:np.clip((f-a)/(b-a),0,1)
def source(f):                                           # output frame -> Flow frame
    if f<104: return float(f)
    if f<170: return 104+(f-104)*(262-104)/66            # the long 2027 hold runs faster
    s=262+(f-170)
    return float(s) if s<327 else 327+8*np.sin((s-327)*.055)
G={}
def load():
    if G: return G
    cap=cv2.VideoCapture('assets/flow-video.mp4'); F=[]
    while True:
        ok,x=cap.read()
        if not ok: break
        F.append(x)
    G['F']=F; G['wall']=cv2.imread('assets/clean-wall.png').astype(np.float32); m=np.zeros((1280,720),np.uint8); m[0:240]=255; m[720:1000,:330]=255; m[250:900,640:]=255; m[250:1000,:55]=255; G['m']=m; G['M']={}
    p=np.zeros((1280,720),np.float32); cv2.fillPoly(p,[np.array([(60,238),(622,238),(622,322),(664,334),(668,470),(660,592),(606,604),(534,604),(526,690),(500,716),(470,742),(60,742)])],1.); G['hole']=cv2.GaussianBlur(p,(0,0),5)[...,None]
    b=Image.open('assets/brand-frame.png').convert('RGB'); c=Image.new('RGB',(W,H),'white'); lg=b.crop((425,50,655,165)); c.paste(lg.resize((212,106),Image.LANCZOS),((W-212)//2,12)); c.paste(b.crop((0,1262,W,H)),(0,1262)); G['page']=np.asarray(c).astype(np.float32)
    a=Image.new('L',(CW*2,CH*2),0); ImageDraw.Draw(a).rounded_rectangle((0,0,CW*2-1,CH*2-1),44,fill=255); G['round']=np.asarray(a.resize((CW,CH),Image.LANCZOS)).astype(np.float32)[...,None]/255
    # one glass cube, cut from the opening shot, tints every flying cube
    s=F[0][497:545,290:338].astype(np.float32); yy,xx=np.mgrid[0:48,0:48]; al=np.clip((s[...,0]-120)/70,0,1); al=cv2.GaussianBlur(al,(0,0),.7); G['cube']=(s,al)
    # where the cubes start: the lit 2027 in the frame we take over from
    g=F[TAKE].astype(np.float32)[330:600]; lit=cv2.GaussianBlur(g[...,0],(0,0),2)>105; ys,xs=np.nonzero(lit); r=np.random.default_rng(4); o=r.permutation(len(ys)); P=[]
    for i in o:
        q=(xs[i],ys[i]+330)
        if 55<q[0]<668 and all((q[0]-u)**2+(q[1]-v)**2>17**2 for u,v in P): P.append(q)
    G['P']=np.array(P,np.float32)
    # lettering, drawn at output size inside the card at zoom 1
    f1=ImageFont.truetype('fonts/dosis-600.ttf',194); f2=ImageFont.truetype('fonts/poppins-500.ttf',39); f3=ImageFont.truetype('fonts/poppins-600.ttf',34); G['X']=100
    L=[]
    for y,t in ((186,'Happy'),(378,'New Year')):
        for i,ch in enumerate(t):
            if ch==' ': continue
            im=Image.new('L',(CW,CH),0); d=ImageDraw.Draw(im); x=G['X']+f1.getlength(t[:i+1])-f1.getlength(ch); d.text((x,y),ch,font=f1,fill=255,anchor='ls'); bb=im.getbbox(); L.append((np.asarray(im).astype(np.float32)/255,bb))
    G['L']=L; al=sum(l[0] for l in L).clip(0,1); ys,xs=np.nonzero(al>.6); k=r.choice(len(ys),len(P)); G['Q']=np.stack([xs[k],ys[k]],1).astype(np.float32)
    def lay(draw):
        im=Image.new('RGBA',(CW,CH),(0,0,0,0)); draw(ImageDraw.Draw(im)); return np.asarray(im).astype(np.float32)
    G['s1']=lay(lambda d:(d.text((G['X']+6,452),"Here’s to Reaching",font=f2,fill=(255,255,255,255)),d.text((G['X']+6,502),'New Heights Together',font=f2,fill=(255,255,255,255))) and None)
    w=f3.getlength('Boom Lift Rentals')
    G['s2']=lay(lambda d:(d.rounded_rectangle((G['X']+6,574,G['X']+6+w+60,574+66),33,fill=ORANGE+(255,)),d.text((G['X']+36,574+33),'Boom Lift Rentals',font=f3,fill=(255,255,255,255),anchor='lm')) and None)
    return G
def motion(i):                                           # camera drift between the wall plate (last frame) and frame i
    if i not in G['M']:
        g=lambda k:cv2.cvtColor(G['F'][k],cv2.COLOR_BGR2GRAY); p=cv2.goodFeaturesToTrack(g(335),400,.005,6,mask=G['m']); q,s,_=cv2.calcOpticalFlowPyrLK(g(335),g(i),p,None,winSize=(31,31),maxLevel=4); k=s[:,0]==1
        G['M'][i]=np.float64([[1,0,0],[0,1,0]]) if i>=335 else cv2.estimateAffinePartial2D(p[k],q[k],ransacReprojThreshold=1.)[0]
    return G['M'][i]
def plate(i):
    x=G['F'][i].astype(np.float32)
    if i<TAKE: return x
    w=cv2.warpAffine(G['wall'],motion(i),(720,1280),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    h=G['hole'].copy(); z=x[585:665,470:664]; b=np.clip((cv2.GaussianBlur(z[...,0]-z[...,2],(0,0),1.5)-52)/18,0,1); b=cv2.GaussianBlur(cv2.dilate(b,np.ones((7,7))),(0,0),1.5)[...,None]; h[585:665,470:664]=np.maximum(h[585:665,470:664],b)  # cube light resting on the helmet
    return x*(1-h)+w*h
def frame(f):
    load(); s=source(f); i=int(s); t=s-i; x=plate(i)
    if t>.02 and i+1<len(G['F']): x=x*(1-t)+plate(i+1)*t
    top=236+(330-236)*ease(f/96)+4; z=1+.035*ease(seg(f,LIT,TOTAL)); r=ROWS/z; c=720/z; x0=(720-c)*.35; y0=top+(ROWS-r)*.45
    T=np.float64([[CW/c,0,-x0*CW/c],[0,CH/r,-y0*CH/r]]); v=cv2.warpAffine(x,T,(CW,CH),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE); v=v+(v-cv2.GaussianBlur(v,(0,0),1.6))*.45
    Z=np.float64([[z,0,-x0*z*K],[0,z,-(ROWS-r)*.45*K*z]])  # the same push-in for everything drawn on top
    warp=lambda a:cv2.warpAffine(a,Z,(CW,CH),flags=cv2.INTER_LINEAR)
    if f>=SWAP:
        v=v[...,::-1].copy(); add=np.zeros((CH,CW,3),np.float32)
        hot=ease(seg(f,LIT-3,LIT+14)); flash=np.exp(-max(0,f-LIT-2)/7)*(f>=LIT-3)
        ink=np.zeros((CH,CW),np.float32); rope=np.zeros((CH,CW),np.float32)
        for n,(l,bb) in enumerate(G['L']):
            p=ease(seg(f,LIT-6+n*.9,LIT+4+n*.9)); ink+=l*p
            for q in ((bb[0]*.72+bb[2]*.28),(bb[0]*.28+bb[2]*.72)):
                col=l[:,int(q)]; e=np.nonzero(col>.5)[0]
                if len(e) and bb[3]<230: cv2.line(rope,(int(q),0),(int(q),int(e[0])),float(p),1,cv2.LINE_AA)
        ink=warp(ink.clip(0,1)); rope=warp(rope)
        v=v*(1-rope[...,None]*.5)+np.float32([176,150,112])*rope[...,None]*.5
        g=sum(cv2.GaussianBlur(ink,(0,0),r)*a for r,a in ((6,.8),(20,.7),(60,.7)))*(1+.8*flash)
        add+=g[...,None]*np.float32([255,166,74])*.62
        v=v+add*(1-ink[...,None])*(1-v/330).clip(0,1); v=v*(1-ink[...,None])+np.float32(WARM)*ink[...,None]
        # the cubes leave 2027, swirl and settle into the letters
        if f<LIT+20:
            sp,al=G['cube']; M=T@np.vstack([np.float64([[1,0,0],[0,1,0]]),[0,0,1]]); rg=np.random.default_rng(9)
            for a,b in zip(G['P'],G['Q']):
                d=rg.uniform(0,6); sw=rg.uniform(-1,1); sz=rg.uniform(21,27); p=ease(seg(f,SWAP+d,LIT+d*.9)); fade=(1-ease(seg(f,LIT-3+d*.6,LIT+7+d*.6)))
                if fade<=0: continue
                a2=M@np.float64([a[0],a[1],1]); w=np.sin(np.pi*p); px=a2[0]*(1-p)+b[0]*p+sw*150*w; py=a2[1]*(1-p)+b[1]*p-(60+90*abs(sw))*w
                n=max(6,int(sz*K*(1-.45*p))); n+=n%2; S=cv2.resize(sp,(n,n),interpolation=cv2.INTER_AREA)[...,::-1]; A=cv2.resize(al,(n,n),interpolation=cv2.INTER_AREA)*fade; X,Y=int(px-n/2),int(py-n/2)
                if X<0 or Y<0 or X+n>CW or Y+n>CH: continue
                A=A[...,None]; v[Y:Y+n,X:X+n]=v[Y:Y+n,X:X+n]*(1-A)+np.minimum(S*1.12,255)*A
        for l,a in ((G['s1'],LIT+22),(G['s2'],LIT+36)):
            p=float(out(seg(f,a,a+14)))
            if p>0: q=cv2.warpAffine(l,Z+np.float64([[0,0,0],[0,0,(1-p)*26]]),(CW,CH)); A=q[...,3:]/255*p; v=v*(1-cv2.GaussianBlur(A[...,0],(0,0),14)[...,None]*.45); v=v*(1-A)+q[...,:3]*A
    else: v=v[...,::-1]
    pg=G['page'].copy(); pg[CY:CY+CH,CX:CX+CW]=pg[CY:CY+CH,CX:CX+CW]*(1-G['round'])+v.clip(0,255)*G['round']
    return pg.clip(0,255).astype(np.uint8)
def chunk(a):
    o=f'out/part{a[0]:04d}.mkv'; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-qp','8','-preset','ultrafast','-threads','1',o],stdin=subprocess.PIPE)
    for f in a: p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); return o
def still(f): Image.fromarray(frame(f)).save(f'out/{f}.png'); return f
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        if len(sys.argv)>1: print(list(ex.map(still,map(int,sys.argv[1:]))))
        else:
            n=TOTAL//12; parts=list(ex.map(chunk,[list(range(i,min(i+n,TOTAL))) for i in range(0,TOTAL,n)])); open('out/list.txt','w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in parts))
            subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','out/list.txt','-c','copy','out/picture.mkv'],check=True)
            # the music's drop (14.38 s into the track) lands as the sign lights up
            d=TOTAL/FPS; st=14.38-LIT/FPS
            subprocess.run(['ffmpeg','-v','error','-y','-i','out/picture.mkv','-ss',f'{st:.3f}','-i','assets/music-uplifting-bass.mp3','-i','assets/whoosh.wav','-filter_complex',
              f"[1:a]aresample=48000,volume='if(lt(t,{LIT/FPS-.05:.3f}),1.35,1)':eval=frame,afade=t=in:d=0.4,afade=t=out:st={d-1.4}:d=1.4[m];[2:a]aresample=48000,adelay={int((SWAP-4)/FPS*1000)}:all=1,volume=0.35[w];[m][w]amix=inputs=2:normalize=0:duration=first,volume=-0.9dB,alimiter=limit=0.8:level=false[a]",
              '-map','0:v','-map','[a]','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-colorspace','bt709','-c:a','aac','-b:a','256k','-t',str(d),'-movflags','+faststart','export/acube-new-year-2027.mp4'],check=True)
