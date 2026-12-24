"""Express Cranes New Year 2027. `python build.py 100 260` = stills in out/, `python build.py` = the film."""
import sys,os,math,pickle,subprocess,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from concurrent.futures import ProcessPoolExecutor
R=os.path.dirname(os.path.abspath(__file__))+'/'; os.chdir(R)
W,H,FPS=1080,1350,30; BEAT=60/110.05*FPS; B=lambda n:n*BEAT
DROP=round(B(16)); FLEET=round(B(24)); TOTAL=round(B(41)); MUSIC=39.276          # the drop in the track lands on DROP
NAVY,ORANGE,INK=(46,49,146),(242,101,34),(226,236,255); SHEET=(30,44,116)
HX,HY,HW=50,452,980                                                            # crane on the sheet
clamp=lambda x:max(0.,min(1.,x)); ease=lambda x:(lambda t:t*t*(3-2*t))(clamp(x)); out=lambda x:1-(1-clamp(x))**3
back=lambda x:(lambda t:1+2.2*(t-1)**3+1.2*(t-1)**2)(clamp(x))
KS=lambda s:ImageFont.truetype('fonts/kumbh-sans-700.ttf',s); BC=lambda s,w=600:ImageFont.truetype(f'fonts/barlow-condensed-{w}.ttf',s)
G={}; G_L=[(B(4.5),),(B(8),),(B(11),)]
def lay(fn,w=W,h=H):
    i=Image.new('RGBA',(w*2,h*2)); fn(ImageDraw.Draw(i),i); return np.array(i.resize((w,h),Image.LANCZOS)).astype(np.float32)
def over(c,l,o=1.,dx=0,dy=0,col=None):
    """alpha-composite full-size layer l onto float canvas c"""
    if o<=0: return
    if dx or dy: l=cv2.warpAffine(l,np.float32([[1,0,dx],[0,1,dy]]),(l.shape[1],l.shape[0]))
    a=l[...,3]; ys=np.flatnonzero(a.max(1)>0); xs=np.flatnonzero(a.max(0)>0)
    if not len(ys): return
    s=np.s_[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; al=(a[s]*(o/255))[...,None]; c[s]=c[s]*(1-al)+(l[s][...,:3] if col is None else np.float32(col))*al
def text(d,xy,t,f,fill,sp=0,anchor='la'):
    """text at 2x with letter spacing; anchor l/m/r + a/s"""
    w=sum(f.getlength(c)+sp for c in t)-sp; x=xy[0]-(w/2 if anchor[0]=='m' else w if anchor[0]=='r' else 0)
    if not sp: d.text((x,xy[1]),t,font=f,fill=fill,anchor='l'+anchor[1]); return w
    for c in t: d.text((x,xy[1]),c,font=f,fill=fill,anchor='l'+anchor[1]); x+=f.getlength(c)+sp
    return w
def linemap(im,s=1.):
    a=np.array(im).astype(np.float32); al=a[...,3]/255; g=cv2.cvtColor((a[...,:3]*al[...,None]+255*(1-al[...,None])).astype('uint8'),cv2.COLOR_RGB2GRAY)
    g=cv2.bilateralFilter(g,9,22,7).astype(np.float32)/255; b=lambda x:cv2.GaussianBlur(g,(0,0),x*s)
    l=np.clip((np.maximum(0,b(4.2)-b(1.5))*9-.10)*1.4,0,1); q=b(1.6); l=np.maximum(l,np.clip((np.hypot(cv2.Sobel(q,-1,1,0),cv2.Sobel(q,-1,0,1))-.16)*1.6,0,.7))*(al>.15)
    p=cv2.GaussianBlur(al,(0,0),.9*s); return np.maximum(l,np.clip(np.hypot(cv2.Sobel(p,-1,1,0),cv2.Sobel(p,-1,0,1))*.8,0,1))
def trace(im):
    a=np.array(im).astype(np.float32); al=a[...,3]/255; g=cv2.bilateralFilter(cv2.cvtColor((a[...,:3]*al[...,None]+255*(1-al[...,None])).astype('uint8'),cv2.COLOR_RGB2LAB),7,28,5)
    e=np.zeros(al.shape,np.uint8)
    for c,(lo,hi) in enumerate(((38,105),(30,80),(30,80))): e|=cv2.Canny(g[...,c],lo,hi,L2gradient=True)
    pt=(e|cv2.Canny((al>.5).astype('uint8')*255,50,100))>0; h,w=pt.shape; N=[(0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,-1),(-1,1)]
    nb=lambda y,x:[(y+j,x+i) for j,i in N if 0<=y+j<h and 0<=x+i<w and pt[y+j,x+i]]; P=[]
    for p in sorted(zip(*np.nonzero(pt)),key=lambda p:len(nb(*p))):
        if not pt[p]: continue
        q=[p]; pt[p]=False
        for _ in (0,1):
            while c:=nb(*q[-1]):
                if len(q)>3: d=(int(q[-1][0])-int(q[-4][0]),int(q[-1][1])-int(q[-4][1])); c.sort(key=lambda z:-((z[0]-q[-1][0])*d[0]+(z[1]-q[-1][1])*d[1]))
                pt[c[0]]=False; q.append(c[0])
            q.reverse()
        if len(q)>=9: P.append(np.array(q,np.float32)[:,::-1])
    return P
# ---- the fleet: name, width, centre x, ground y (in a 1600x2000 layout), flip, arrival beat after FLEET
FL=[('crawler',490,250,1335,1,4),('crawler',490,1350,1335,0,4.5),('yellow',470,1290,1400,0,1),('green',470,1050,1405,0,1.5),('red',520,800,1410,0,2),('blue',520,520,1415,0,2.5),('white',520,280,1420,0,3),('hero',1180,800,1900,0,0)]
Q=.675; UP=-58; YARD='assets/empty-yard.png'
def machine(n,w,cx,gy,fl):
    k=Image.open(f'assets/cranes/{n}.png').convert('RGBA'); k=k.transpose(Image.FLIP_LEFT_RIGHT) if fl else k
    w=round(w*Q); h=round(k.height*w/k.width); k=k.resize((w,h),Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8,45,2)); x=round(cx*Q-w/2); y=round(gy*Q)-h+UP
    a=np.array(k).astype(np.float32); L=np.zeros((H,W,4),np.float32); L[y:y+h,x:x+w]=a
    # contact shadow and soft reflection follow the lowest edge of the machine
    al=a[...,3]>120; bot=np.where(al.any(0),h-1-al[::-1].argmax(0),-1).astype(float); lo=np.array([bot[max(0,i-w//16):i+w//16+1].max() for i in range(w)]); lo=cv2.GaussianBlur(lo[None].astype(np.float32),(0,0),w/22)[0]
    sh=np.zeros((H,W),np.float32); rf=np.zeros((H,W,4),np.float32)
    for i in range(w):
        if bot[i]<h*.55 or (n=='hero' and i<w*.29): continue
        g=int(y+lo[i]); X=x+i
        sh[g-round(h*.045):min(H,g+round(h*.012)),X]=1
        for j in range(round(h*.32)):
            s=int(bot[i]-j)
            if s>=0 and g+j<H: rf[g+j,X,:3]=a[s,i,:3]; rf[g+j,X,3]=a[s,i,3]*.20*(1-j/(h*.32))**1.5
    sh=np.clip(cv2.GaussianBlur(sh,(0,0),7)*.62+cv2.GaussianBlur(sh,(0,0),26)*.7,0,.8); S=np.zeros((H,W,4),np.float32); S[...,:3]=(26,26,46); S[...,3]=sh*255
    rf=cv2.GaussianBlur(rf,(0,0),2.2); ln=np.zeros((H,W,4),np.float32); ln[...,:3]=INK; ln[y:y+h,x:x+w,3]=linemap(k,.55)*255
    return dict(im=L,sh=S,rf=rf,ln=ln,box=(x,y,w,h))
def yard():
    if os.path.exists(YARD):
        i=Image.open(YARD).convert('RGB'); s=max(W/i.width,H/i.height); i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS); return np.array(i.crop(((i.width-W)//2,(i.height-H)//2,(i.width-W)//2+W,(i.height-H)//2+H))).astype(np.float32)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); hz=812; t=np.clip(yy/hz,0,1)[...,None]
    st=[(0,(150,190,232)),(.45,(203,220,238)),(.75,(250,228,205)),(1,(255,206,158))]; c=np.zeros((H,W,3),np.float32)
    for (a,p),(b,q) in zip(st,st[1:]): m=((t>=a)&(t<=b))[...,0]; u=(t[m]-a)/(b-a); c[m]=np.float32(p)*(1-u)+np.float32(q)*u
    r=np.hypot((xx-540)/1.25,yy-hz+26); c+=np.float32((255,226,170))*(np.exp(-(r/150)**2)*.55+np.exp(-r/300)*.30)[...,None]
    rng=np.random.default_rng(4); n=cv2.GaussianBlur(cv2.resize(rng.random((26,9),np.float32),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),14); c+=((n-.5)*22*np.clip(1-abs(yy-330)/420,0,1))[...,None]
    sk=np.full(W,hz,np.float32); x=0
    while x<W: w=int(rng.integers(26,80)); sk[x:x+w]=hz-rng.integers(8,58)*(.5+abs(x-540)/800); x+=w
    m=(yy>cv2.GaussianBlur(sk[None],(0,0),1.2))&(yy<hz); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.4)[...,None]; c=c*(1-m*.42)+np.float32((206,172,164))*m*.42
    g=np.clip((yy-hz)/(H-hz),0,1)[...,None]; gr=np.float32((232,214,200))*(1-g)+np.float32((206,210,220))*g; gr=gr+np.float32((60,40,14))*np.exp(-((xx-540)/(150+(yy-hz)*.7))**2)[...,None]*(1-g)**1.5
    gr+=(cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1.2)*4)[...,None]
    for k in (.05,.16,.36,.68): j=int(hz+(H-hz)*k); gr[j:j+max(1,round(k*4))]*=.955
    c=np.where((yy>=hz)[...,None],gr,c); return np.clip(cv2.GaussianBlur(c,(0,0),.6),0,255)
def load():
    rng=np.random.default_rng(1); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    v=1.12-.42*np.hypot((xx-540)/760,(yy-640)/960)**2; s=np.float32(SHEET)*v[...,None]; s+=(cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1)*2.6)[...,None]; G['sheet']=s
    g=np.zeros((H,W),np.float32); g[:,::27]=.055; g[::27,:]=.055; g[:,::135]=.13; g[::135,:]=.13; G['grid']=g
    h=Image.open('assets/cranes/hero.png').convert('RGBA'); hh=round(h.height*HW/h.width); G['hh']=hh
    G['ln']=cv2.resize(linemap(h.resize((HW*2,hh*2),Image.LANCZOS)),(HW,hh),interpolation=cv2.INTER_AREA); k=h.resize((HW,hh),Image.LANCZOS); G['hero']=np.array(k.filter(ImageFilter.UnsharpMask(1,55,2))).astype(np.float32)
    # drawing order: chassis and cab, then counterweights to boom head, then the hook
    P=[]; 
    for p in [q[i:i+141] for q in trace(k) for i in range(0,max(1,len(q)-8),140)]:
        c=p.mean(0); n=len(p)
        z=(.80+.12*c[1]/hh) if c[0]<178 and c[1]>225 else (.02+.30*(1-c[0]/HW)) if c[1]>205 and c[0]>285 else (.28+.46*(1-c[0]/HW))
        P.append((B(1)+z*B(10.6)+rng.random()*5-min(n,200)*.02,max(14,n/16),p))
    G['paths']=P
    G['frame']=lay(lambda d,i:[d.rectangle((52,52,W*2-52,H*2-52),outline=INK+(210,),width=4),d.rectangle((72,72,W*2-72,H*2-72),outline=INK+(90,),width=2)]+
        [d.text((W*2*(k+.5)/6,62),str(k+1),font=BC(18),fill=INK+(150,),anchor='mm') for k in range(0)])
    lg=Image.open('assets/logo.png').convert('RGBA'); a=np.array(lg); w=a.copy(); w[(a[...,2]>a[...,0])]=[0,0,0,0]; blue=(a[...,2]>a[...,0]); w=a.copy(); w[blue,:3]=255
    def logo(im,wd,x,y): 
        i=Image.fromarray(im).resize((wd,round(wd*481/3081)),Image.LANCZOS); L=np.zeros((H,W,4),np.float32); L[y:y+i.height,x:x+wd]=np.array(i); return L
    G['logoW']=logo(w,300,W-64-300,70); G['logoC']=logo(a,470,(W-470)//2,56)
    G['t1']=lay(lambda d,i:text(d,(128,140),'DRAWING NO. 01',BC(56),INK+(200,),6)); G['t2']=lay(lambda d,i:text(d,(122,232),'Project 2027',KS(208),(255,255,255,255)))
    # labels: leader line first, then the words
    lab=lambda x,y,a,b,an='l':lay(lambda d,i:(text(d,(x*2,y*2),a,BC(54),ORANGE+(255,),6,an+'a'),text(d,(x*2,y*2+62),b,BC(92),(255,255,255,255),0,an+'a')))
    G['L']=[(B(4.5),[(606,HY+90),(606,414),(622,414)],lab(634,374,'BOOM LENGTH','As High as You Dream')),(B(8),[(610,HY+392),(610,1000),(640,1000)],lab(652,962,'LIFT DATE','01.01.2027')),(B(11),[(116,HY+474),(116,1000),(140,1000)],lab(152,962,'LOAD','12 Months of Big Plans'))]
    c=[('CLIENT','Our Partners'),('DRAWN BY','Team Express Cranes'),('SINCE','1967'),('CAPACITY','Up to 900 Ton')]; X=[64,300,640,790,1016]
    def tb(d,i):
        d.rectangle((X[0]*2,1156*2,X[-1]*2,1282*2),outline=INK+(190,),width=3)
        for x in X[1:-1]: d.line((x*2,1156*2,x*2,1282*2),fill=INK+(190,),width=3)
        for x,(p,q) in zip(X,c): text(d,(x*2+32,1156*2+40),p,BC(38),INK+(190,),4); text(d,(x*2+32,1156*2+110),q,BC(66),(255,255,255,255))
    G['tb']=lay(tb)
    def st(d,i):
        d.rounded_rectangle((60,60,1000,330),26,outline=ORANGE+(255,),width=16); d.rounded_rectangle((88,88,972,302),14,outline=ORANGE+(255,),width=5); d.text((530,196),'APPROVED',font=BC(190),fill=ORANGE+(255,),anchor='mm')
    s=lay(st,530,195); n=cv2.GaussianBlur(rng.random((195,530)).astype(np.float32),(0,0),1.1); s[...,3]*=np.clip((n-.36)*16,.72,1); G['stamp']=s
    G['head']=lay(lambda d,i:(text(d,(W,196),'2027',KS(660),NAVY+(255,),0,'ma'))); G['head2']=lay(lambda d,i:text(d,(W,2030),'Planned to Perfection',KS(176),NAVY+(255,),0,'ma')); G['bar']=lay(lambda d,i:d.rounded_rectangle((W-110,2262,W+110,2274),6,fill=ORANGE+(255,)))
    G['studio']=yard()
    G['M']=[machine(*m[:5]) for m in FL]
    G['hny']=[lay(lambda d,i,t=t,x=x:d.text((x,300),t,font=KS(228),fill=NAVY+(255,),anchor='la')) for t,x in (lambda f:(lambda w:[(t,(W*2-sum(w)-2*60)/2+sum(w[:j])+j*60) for j,t in enumerate(('Happy','New','Year'))])([f.getlength(t) for t in ('Happy','New','Year')]))(KS(228))]
    G['yr']=lay(lambda d,i:text(d,(W,596),'2027',KS(330),ORANGE+(255,),0,'ma'))
    f=BC(60); its=['www.expresscranes.com','+91 90048 32326','info@expresscranes.com']
    def ft(d,i):
        d.rectangle((0,1278*2,W*2,H*2),fill=NAVY+(255,)); d.rectangle((0,1278*2,W*2,1278*2+8),fill=ORANGE+(255,)); w=[f.getlength(t)+2*0 for t in its]; gap=(W*2-sum(w)-160)/2; x=80
        for j,t in enumerate(its): d.text((x,1316*2),t,font=f,fill=(255,255,255,255),anchor='lm'); x+=w[j]+gap
    G['foot']=lay(ft)
def poly(c,pts,p,col=INK,o=.9,th=2):
    q=np.float32(pts); L=np.hypot(*np.diff(q,axis=0).T); r=L.sum()*clamp(p); m=np.zeros((H,W),np.uint8)
    for a,b,l in zip(q,q[1:],L):
        if r<=0: break
        e=a+(b-a)*min(1,r/l); cv2.line(m,tuple(np.int32(a*16)),tuple(np.int32(e*16)),255,th,cv2.LINE_AA,4); r-=l
    if clamp(p)>0: cv2.circle(m,tuple(np.int32(q[0]*16)),6*16,255,-1,cv2.LINE_AA,4)
    m=(m*(o/255))[...,None]; c[:]=c*(1-m)+np.float32(col)*m
def sheet(f):
    c=G['sheet'].copy(); r=ease(f/20); yy,xx=np.ogrid[0:H,0:W]; gr=G['grid']*np.clip((r*1150-np.hypot(xx-540,yy-690))/120,0,1); c+=(255-c)*gr[...,None]*(.9)
    over(c,G['frame'],ease((f-4)/14)); over(c,G['logoW'],ease((f-10)/14))
    # title types itself in like a plotter
    for l,t,x0,x1 in ((G['t1'],4,60,420),(G['t2'],8,56,700)):
        p=ease((f-t)/22); m=l.copy(); m[...,3]*=np.clip((x0+(x1-x0)*p-np.arange(W))/10,0,1)[None]; over(c,m)
    hh=G['hh']; mk=np.zeros((hh,HW),np.uint8); tip=np.zeros((hh,HW),np.uint8)
    for t0,d,p in G['paths']:
        u=(f-t0)/d
        if u<=0: continue
        n=max(2,int(len(p)*min(u,1))); q=[np.int32(p[:n]*16)]; cv2.polylines(mk,q,False,255,8,cv2.LINE_AA,4)
        if u<1: cv2.polylines(tip,[np.int32(p[max(0,n-12):n]*16)],False,255,2,cv2.LINE_AA,4)
    s=np.s_[HY:HY+hh,HX:HX+HW]; v=G['ln']*np.maximum(mk/255.,ease((f-B(11.6))/12))*.96; c[s]=c[s]*(1-v[...,None])+np.float32(INK)*v[...,None]
    if tip.any(): t=np.maximum(tip/255.,cv2.GaussianBlur(tip,(0,0),4)/255.*.9).clip(0,1)[...,None]; c[s]=c[s]*(1-t)+np.float32((255,214,170))*t
    # construction marks on the wheels
    for i,(x,y,a,b) in enumerate(((557,329,40,55),(632,316,32,48))):
        p=ease((f-B(2.5+i*.7))/20); o=.55*p*(1-.4*ease((f-B(13))/10))
        if p>0:
            m=np.zeros((H,W),np.uint8); C=(HX+x,HY+y); cv2.ellipse(m,C,(a+9,b+9),-4,-90,-90+360*p,255,1,cv2.LINE_AA)
            for k in range(-9,10): 
                if abs(k)<=9*p and k%2==0: cv2.line(m,(C[0]+k*8-3,C[1]),(C[0]+k*8+3,C[1]),255,1); cv2.line(m,(C[0],C[1]+k*9-3),(C[0],C[1]+k*9+3),255,1)
            m=(m*(o/255))[...,None]; c[:]=c*(1-m)+np.float32(ORANGE)*m
    for t,pts,l in G['L']: poly(c,pts,ease((f-t)/10),ORANGE); over(c,l,ease((f-t-7)/9),dx=(1-out((f-t-7)/12))*-16)
    over(c,G['tb'],ease((f-B(2))/16))
    t=(f-B(13.5))/6
    if t>0:
        z=1+1.1*(1-out(t)); a=-9; w,h=530,195; M=cv2.getRotationMatrix2D((w/2,h/2),-a,z*.98); M[0,2]+=560-w/2; M[1,2]+=690-h/2+24
        l=cv2.warpAffine(G['stamp'],M,(W,H),flags=cv2.INTER_AREA); over(c,l,clamp(t*1.5))
    z=1+.03*max(0,1-f/DROP); return cv2.warpAffine(c,np.float32([[z,0,540*(1-z)],[0,z,675*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)   # slow pull-back, exact by the drop
def works(c,f):
    """fireworks drawn as plain drafting lines, one burst every beat and a half"""
    for i,(x,y,r) in enumerate([(196,452,104),(884,452,104),(540,570,92),(150,330,70),(930,330,70)]*3):
        u=(f-FLEET-B(7+i*1.0))/42
        if not 0<u<1 or f>TOTAL: continue
        m=np.zeros((H,W),np.uint8); a,b=out(u*1.5),out(max(0,u-.18)*1.35)*.97; n=20
        for k in range(n):
            t=2*math.pi*(k+.5*(i%2))/n; q=r*(1 if k%2 else .68); dy=26*u*u
            cv2.line(m,(int((x+math.cos(t)*q*(.12+.88*b))*16),int((y+math.sin(t)*q*(.12+.88*b)+dy)*16)),(int((x+math.cos(t)*q*(.12+.88*a))*16),int((y+math.sin(t)*q*(.12+.88*a)+dy)*16)),255,3,cv2.LINE_AA,4)
        m=(m*((1-ease((u-.55)/.45))*.9/255))[...,None]; c[:]=c*(1-m)+np.float32(ORANGE if i%2==0 else NAVY)*m
def bright(f):
    """the real crane, then the whole fleet"""
    k=f-DROP; c=G['studio'].copy(); works(c,f); e=ease((f-FLEET)/26); hh=G['hh']
    over(c,G['head'],1-ease((f-FLEET+2)/10),dy=(1-out((k-1)/14))*90)
    M=G['M'][-1]; x,y,w,h=M['box']; s=1+(w/HW-1)*e; z=s*(1+.03*(1-e)*k/60); px=HX+(x-HX)*e-HW*(z-s)/2; py=HY+(y-HY)*e-hh*(z-s)/2; 
    for m,(n,_,_,_,fl,t) in list(zip(G['M'],FL))[:-1]:
        u=(f-FLEET-B(t))
        if u<-12: continue
        # each machine is drawn in line first, then turns real on the beat
        o=ease((u+12)/10); q=back(u/12) if u>0 else 0; dx=(1-out((u+12)/22))*(120 if m['box'][0]+m['box'][2]/2>540 else -120)
        over(c,m['sh'],clamp(u/8)); over(c,m['rf'],clamp(u/10)); over(c,m['ln'],o*(1-clamp(u/8)),dx=dx,col=NAVY); over(c,m['im'],clamp(u/5),dx=dx)
    A=np.float32([[z,0,px],[0,z,py]]); back0=np.float32([[z/(w/HW),0,px-x*z/(w/HW)],[0,z/(w/HW),py-y*z/(w/HW)]])
    for n in ('sh','rf'): over(c,cv2.warpAffine(M[n],back0,(W,H),flags=cv2.INTER_LINEAR))
    pre=G['hero']; r=max(1,1/z)
    if z<.97: pre=cv2.GaussianBlur(pre,(0,0),.35*(1/z)); 
    over(c,cv2.warpAffine(pre,A,(W,H),flags=cv2.INTER_CUBIC).clip(0,255) if e<1 else M['im'])
    if f<FLEET+12: q=1-ease((f-FLEET+2)/10); over(c,G['head2'],ease((k-B(1))/10)*q,dy=(1-out((k-B(1))/14))*26); over(c,G['bar'],ease((k-B(1.6))/9)*q)
    g=f-FLEET-B(5)
    for j,l in enumerate(G['hny']): over(c,l,ease((g-B(j*.5))/7),dy=(1-back((g-B(j*.5))/14))*34)
    g-=B(2)
    if g>0: over(c,G['yr'],ease(g/6),dy=(1-back(g/14))*40)
    over(c,G['logoC'],ease((f-FLEET-B(3))/14)); over(c,G['foot'],1,dy=(1-out((f-FLEET-B(8))/14))*80) if f>FLEET+B(8) else None
    return c
def frame(f):
    if not G: load()
    if f<DROP-1: c=sheet(f)
    else:
        c=bright(max(f,DROP)); p=(f-DROP+1)/11
        if p<1:   # a sheet of light sweeps the drawing away
            b=sheet(f); yy,xx=np.ogrid[0:H,0:W]; e=-260+(W+700)*ease(p); d=e-(xx+yy*.28); m=np.clip(d/6+.5,0,1)[...,None]; c=b*(1-m)+c*m; gl=np.exp(-(d/46.)**2)+.35*np.exp(-(d/170.)**2); c+=(np.float32((255,232,205))-c*.4)*gl.clip(0,1)[...,None]
    if f<8: c*=.7+.3*f/8
    return c.clip(0,255).astype(np.uint8)
def still(f): Image.fromarray(frame(f)).save(f'out/{f}.png'); return f
def chunk(a):
    i,s,e=a; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','15','-threads','1','-pix_fmt','yuv420p',f'out/c{i}.mp4'],stdin=subprocess.PIPE)
    for f in range(s,e): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); return i
if __name__=='__main__':
    os.makedirs('out',exist_ok=True); cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as ex:
        if len(sys.argv)>1: print(DROP,FLEET,TOTAL,list(ex.map(still,map(int,sys.argv[1:])))); sys.exit()
        n=12; b=[TOTAL*i//n for i in range(n+1)]; list(ex.map(chunk,[(i,b[i],b[i+1]) for i in range(n)]))
    import audio; audio.build()
