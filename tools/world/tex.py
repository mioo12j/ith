"""Every block texture in the Inspire Talent Hub world, painted at 16x16. Original work: nothing sampled from any game."""
import numpy as np, colorsys, zlib
S=16
def h2(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],float)
def ramp(*hs): return np.array([h2(h) for h in hs])
def auto(h,n=5,spread=.16,cool=.03):
    """a hue-shifted ramp round one colour: shadows lean cool and rich, lights lean warm"""
    r,g,b=h2(h)/255; H,L,Q=colorsys.rgb_to_hls(r,g,b); out=[]
    for i in range(n):
        t=(i/(n-1)*2-1); out.append(np.array(colorsys.hls_to_rgb((H-cool*t*(1 if .05<H<.6 else -1))%1,min(.97,max(.03,L*(1+spread*t)+.012*t)),min(1,Q*(1-.10*t))))*255)
    return np.array(out)
R=lambda s:np.random.default_rng(zlib.crc32(str(s).encode()))
def rgba(idx,pal,a=None): o=np.zeros((S,S,4),np.uint8); o[...,:3]=np.clip(pal[np.clip(idx,0,len(pal)-1)],0,255); o[...,3]=255 if a is None else a; return o
def strokes(seed,base,n,val,lmin,lmax,horiz=.8,idx=None,thick=.25):
    """short brush marks, wrapped"""
    r=R(seed); I=np.full((S,S),base) if idx is None else idx.copy()
    for _ in range(n):
        x,y=r.integers(0,S,2); L=r.integers(lmin,lmax+1); h=r.random()<horiz; v=val if np.isscalar(val) else r.choice(val)
        for k in range(L):
            X,Y=((x+k)%S,y) if h else (x,(y+k)%S); I[Y,X]=v
            if r.random()<thick: I[(Y+1)%S if h else Y,X if h else (X+1)%S]=v
    return I
T={}
def put(name,a): T[name]=a
# ---- earth -------------------------------------------------------------------------------------
def dirt(seed='dirt',pal=None):
    p=pal if pal is not None else ramp('#8a6350','#9b715b','#a97e66','#b68b72','#c69c82'); I=strokes(seed,2,10,1,2,4); I=strokes(seed+'b',2,8,3,1,3,idx=I); I=strokes(seed+'c',2,3,0,1,2,idx=I,thick=0); I=strokes(seed+'d',2,3,4,1,2,idx=I,thick=0); return I,p
I,p=dirt(); put('dirt',rgba(I,p)); DI,DP=I,p
def grasstop(seed,pal):
    I=strokes(seed,2,9,1,1,3,.6,thick=.2); r=R(seed+'t')
    for _ in range(13):
        x,y=r.integers(0,S,2); I[y,x]=4 if r.random()<.45 else 3; I[(y+1)%S,x]=3; I[(y+2)%S,(x+(1 if r.random()<.5 else 0))%S]=1
    return I
G=ramp('#9bbf84','#a8cb90','#b3d59b','#bfdfa8','#cfebba')          # painted light: the land tints it
put('grass_top',rgba(grasstop('grass',G),G))
def side(fr,seed,edge=(2,3,3,4,4,5,5,6),base=None,bp=None):
    B=rgba(DI if base is None else base,DP if bp is None else bp); r=R(seed); d=[]; v=4
    for x in range(S): v=int(np.clip(v+r.choice([-1,0,0,1,1,-1]),2,6)); d.append(v)
    d[-1]=d[0]; F=rgba(grasstop(seed+'f',fr),fr)
    for x in range(S):
        B[:d[x],x]=F[:d[x],x]; B[0,x]=(*fr[4],255); B[d[x]-1,x,:3]=fr[0]; 
        if d[x]<S: B[d[x],x,:3]=B[d[x],x,:3]*.72
    return B,d
B,GD=side(G,'gs'); 
put('grass_side',B)                                                # the fringe is tinted through a mask in the builder
def split(B,d):                                                    # overlay: only the fringe, rest see-through
    o=B.copy()
    for x in range(S): o[d[x]:,x,3]=0
    return o
put('grass_fringe',split(B,GD))
SN=ramp('#dbe6f3','#e6eef8','#f0f5fb','#f8fbfe','#ffffff')
I=strokes('snow',3,5,2,2,5,.9); I=strokes('snow2',3,4,4,2,4,.9,idx=I); put('snow',rgba(I,SN)); B,d=side(SN,'sn'); put('snow_side',B)
def stone(seed,h,n=5,sp=.11,m=12): p=auto(h,n,sp,.02); I=strokes(seed,2,m,1,2,6,.92,thick=.2); I=strokes(seed+'b',2,m-3,3,2,5,.92,idx=I,thick=.15); I=strokes(seed+'c',2,2,0,2,4,.95,idx=I,thick=0); I=strokes(seed+'e',2,2,4,1,3,.95,idx=I,thick=0); return I,p
for n,h in (('stone','#a9adb9'),('deep','#7d8296'),('granite','#a98374'),('basalt','#4a4654'),('slate','#8b97aa'),('limestone','#cbbf9f'),('darkrock','#3a3444')): I,p=stone(n,h); put(n,rgba(I,p))
def cobble(seed,h,gap='dark',k=9,sp=.26):
    """rounded stones: voronoi on a torus, lit from the top left"""
    r=R(seed); p=auto(h,7,sp,.02); pts=[]
    while len(pts)<k:
        c=r.random(2)*S
        if all(np.hypot(*(np.minimum(abs(c-q),S-abs(c-q))))>3.3 for q in pts): pts.append(c)
        elif r.random()<.004: k-=1
    Y,X=np.mgrid[0:S,0:S]+.5; D=[]
    for c in pts: dx=abs(X-c[0]); dx=np.minimum(dx,S-dx); dy=abs(Y-c[1]); dy=np.minimum(dy,S-dy); D.append(np.hypot(dx,dy*1.12))
    D=np.array(D); o=np.argsort(D,0); d1=np.take_along_axis(D,o[:1],0)[0]; d2=np.take_along_axis(D,o[1:2],0)[0]; id=o[0]; tone=r.integers(2,5,len(pts)); I=tone[id]
    edge=(d2-d1)<1.15; U=np.roll(id,1,0)!=id; Lf=np.roll(id,1,1)!=id; Dn=np.roll(id,-1,0)!=id; Rt=np.roll(id,-1,1)!=id
    I=np.where((Dn|Rt),I-2,I); I=np.where((np.roll(Dn|Rt,1,0)&(np.roll(id,1,0)!=id)),I+1,I); I=np.where(edge&(Dn|Rt),0,I); return np.clip(I,0,6),p
for n,h in (('cobble','#a4a8b2'),('mossrock','#7f8f74'),('sandcobble','#d2b27c'),('rubble','#6d6875')): I,p=cobble(n,h); put(n,rgba(I,p))
def bricks(seed,h,w=8,ht=4,mort=None,off=True,sp=.13,mrt=1):
    r=R(seed); p=auto(h,5,sp,.02); m=h2(mort) if mort else p[0]*.8; o=rgba(np.full((S,S),2),p)
    for row in range(S//ht):
        sh=(w//2 if off and row%2 else 0)
        for c in range(S//w):
            t=int(r.choice([1,2,2,3])); x0=(c*w+sh)%S; y0=row*ht
            for y in range(ht):
                for x in range(w):
                    X=(x0+x)%S; Y=y0+y
                    if y==ht-1 or x==w-1: o[Y,X,:3]=m
                    else: k=t+(1 if y==0 else 0)-(1 if (y==ht-2 and ht>3) else 0); k=np.clip(k,0,4); o[Y,X,:3]=np.clip(p[k]*(1+r.normal(0,.012)),0,255)
    return o
put('stonebrick',bricks('sb','#969ba6',8,8)); put('brick',bricks('br','#a8523f',8,4,'#cdb9a4')); put('sandbrick',bricks('sab','#ddb980',8,4,'#b48f58')); put('marblebrick',bricks('mb','#eef0f3',8,8,'#c3cad6')); put('redbrick',bricks('rb','#b4553c',8,4,'#8c3d2c')); put('mossbrick',bricks('mbk','#7c8a72',8,8)); put('darkbrick',bricks('dkb','#4b4559',8,4,'#2c2838')); put('whitebrick',bricks('wb','#f3efe6',8,4,'#d8d0c0'))
# vines growing over the old stones
B=T['mossbrick'].copy(); mo=ramp('#466b34','#588042','#6f9a50'); I=strokes('mossy',9,11,[0,1,2],2,5,.7); 
for y in range(S):
    for x in range(S):
        if I[y,x]<9: B[y,x,:3]=mo[I[y,x]]
put('mossybrick',B)
SA=ramp('#d7b678','#e2c48a','#ebd19a','#f2dcab','#f8e7bd'); I=strokes('sand',2,8,1,2,4,.95,thick=.1); I=strokes('sand2',2,7,3,2,4,.95,idx=I,thick=.1); put('sand',rgba(I,SA))
def strata(seed,cols): 
    r=R(seed); o=np.zeros((S,S,4),np.uint8); o[...,3]=255; y=0; 
    seq=[]; 
    while len(seq)<S: seq+= [r.integers(0,len(cols))]*int(r.integers(1,4))
    for y in range(S):
        c=h2(cols[seq[y]]); v=0
        for x in range(S): o[y,x,:3]=np.clip(c*(1+(.03 if r.random()<.12 else 0)-(.04 if r.random()<.1 else 0)),0,255)
    return o
put('sandstone',strata('ss',['#e6c88e','#dcb978','#eed39c','#d3ad6b'])); put('redsand',strata('rs',['#c8704a','#b9603d','#d6835a','#e09a6c'])); put('claybands',strata('cb',['#c4785a','#d99b74','#e7c39b','#a95f47','#b86d50']))
# carved sandstone: lotus panel, jali screen, step edge
def draw(rows,pal): 
    o=np.zeros((S,S,4),np.uint8)
    for y,rw in enumerate(rows):
        for x,c in enumerate(rw):
            if c=='.': continue
            o[y,x]=(*h2(pal[c]),255)
    return o
sp={'a':'#c79f5e','b':'#dcb978','c':'#e9cd94','d':'#f5e1b2','e':'#a98046'}
put('lotus',draw(['aaaaaaaaaaaaaaaa','adddddddddddddde','adcccccccccccbbe','adcccccddccccbbe','adccccdccdcccbbe','adcdcceccecddcbe','adceddceecddecbe','adcceccddcceccbe','adccceddddecccbe','adddcceddecdddbe','adceedcddcdeecbe','adcccceeeecccbbe','adccccccccccccbe','adbbbbbbbbbbbbbe','aeeeeeeeeeeeeeee','aaaaaaaaaaaaaaaa'],sp))
put('jali',draw(['bbbbbbbbbbbbbbbb','bddccddccddccddb','bd..cd..cd..cd.b','bc..dc..dc..dc.b','bcddccddccddccdb','bdccddccddccddcb','bd.cd..cd..cd..b','bc.dc..dc..dc..b','bcddccddccddccdb','bddccddccddccddb','bd..cd..cd..cd.b','bc..dc..dc..dc.b','bcddccddccddccdb','bdccddccddccddcb','beeeeeeeeeeeeeeb','bbbbbbbbbbbbbbbb'],sp))
B=T['sandstone'].copy(); B[:3]=(*h2('#f7e6bb'),255); B[3]=(*h2('#b98f50'),255); put('sandstep',B)
def smooth(seed,h,sp=.045,m=5): p=auto(h,5,sp,.012); I=strokes(seed,2,m,1,3,7,.95,thick=.3); I=strokes(seed+'b',2,m,3,3,6,.95,idx=I,thick=.3); return rgba(I,p)
for n,h in (('white','#f2f3f5'),('cream','#efe3c8'),('plaster','#f5ead2'),('lime','#e8efe2'),('concrete','#c5cad1'),('navy','#123a72'),('gold','#e0a83a'),('red','#cc3a34'),('teal','#2b8f8a'),('pink','#ea78a6'),('yellow','#f2c230'),('blue','#3d7fcf'),('green','#3f9a55'),('orange','#ee8a34'),('violet','#7d59c4'),('charcoal','#363a46'),('maroon','#7e2030'),('sky','#8ec6ee'),('palegrey','#dfe3e8')): put(n,smooth(n,h))
def tile(seed,h,sp=.15):                                             # curved roof tiles
    p=auto(h,6,sp,.02); r=R(seed); o=rgba(np.full((S,S),3),p)
    for row in range(4):
        for c in range(-1,5):
            x0=c*4+(2 if row%2 else 0); t=int(r.choice([0,0,1]))
            for y in range(4):
                for x in range(4):
                    X=(x0+x)%S; Y=row*4+y; k=[4,3,3,1][y]+(1 if x==1 else 0)-(2 if x==3 else 0)-t; o[Y,X,:3]=p[np.clip(k,0,5)]
    return o
put('rooftile',tile('rt','#c0492f')); put('roofslate',tile('rsl','#4f6180')); put('roofgreen',tile('rg','#3f7a5a'))
def metal(seed,h,sp=.1):                                             # corrugated sheet
    p=auto(h,5,sp,.02); I=np.zeros((S,S),int)
    for x in range(S): I[:,x]=[3,4,2,1][x%4]
    return rgba(I,p)
put('tinred',metal('tr','#d8605c')); put('tingreen',metal('tg','#4c8a6c')); put('tinblue',metal('tb','#3f74b4'))
def planks(seed,h,sp=.13):
    p=auto(h,6,sp,.02); r=R(seed); o=rgba(np.full((S,S),3),p)
    for b in range(4):
        t=int(r.choice([-1,0,0,1])); j=int(r.integers(2,14)); 
        for y in range(4):
            for x in range(S):
                k=3+t+(1 if y==0 else 0); k=0 if y==3 else k; o[b*4+y,x,:3]=p[np.clip(k,0,5)]
        for _ in range(3): x=r.integers(0,12); L=r.integers(3,6); y=r.integers(1,3); o[b*4+y,x:x+L,:3]=p[np.clip(2+t,0,5)]
        o[b*4:b*4+3,j,:3]=p[1]; 
        for q in (-1,1): o[b*4+1,(j+q)%S,:3]=p[1]*.9
    return o
for n,h in (('oak','#b98a54'),('pine','#7d5a3a'),('cherrywood','#d79a8e'),('teak','#9a6238'),('dark','#543a2c'),('birch','#d9c48f'),('painted','#e9e2cf'),('bluewood','#4e87b8')): put('plank_'+n,planks(n,h))
def log(seed,h,rh,sp=.2):
    p=auto(h,6,sp,.02); r=R(seed); I=np.zeros((S,S),int)
    for x in range(S): I[:,x]=[3,4,2,3,1,3,4,3][x%8]
    for _ in range(12): x=r.integers(0,S); y=r.integers(0,S); L=r.integers(2,6); I[(y+np.arange(L))%S,x]=r.choice([0,1,5,4])
    a=rgba(I,p); q=auto(rh,5,.12,.02); J=np.zeros((S,S),int)
    for y in range(S):
        for x in range(S): d=int(max(abs(x-7.5),abs(y-7.5))+.5*(min(abs(x-7.5),abs(y-7.5))>5)); J[y,x]=[3,1,3,4,2,3,2,3,3][min(8,d)]
    t=rgba(J,q); 
    for k in range(S): 
        for (y,x) in ((0,k),(15,k),(k,0),(k,15)): t[y,x,:3]=p[2]
    return a,t
for n,h,rh in (('oak','#6f553a','#c39a63'),('pine','#4d3626','#a87b4e'),('cherry','#8a5a5e','#eab8ac'),('chinar','#8b7e6a','#d8b98a'),('palm','#a98a5c','#cfae78'),('jungle','#7b6545','#b98d5b'),('birch','#e6e2d6','#d8c08d')): a,t=log(n,h,rh); put('log_'+n,a); put('logtop_'+n,t)
B=T['log_birch']; r=R('bb')
for _ in range(9): x=r.integers(0,13); y=r.integers(0,S); B[y,x:x+r.integers(2,5),:3]=h2('#4a443c')
def leaves(seed,cols,hole=.13,sz=(2,4)):
    """little leaf shapes laid over each other, light from the top left, a few gaps"""
    p=ramp(*cols); r=R(seed); I=np.full((S,S),0); A=np.zeros((S,S),bool); n=len(p)
    for k in range(64):
        x,y=r.integers(0,S,2); t=1+int(k/64*(n-2)+r.random()*.9); t=min(n-1,t); shp=[((0,0),(1,0),(0,1),(1,1)),((0,0),(1,0),(2,0),(1,1)),((0,0),(0,1),(1,1),(1,2)),((0,0),(1,0),(1,1))][r.integers(0,4)]
        for i,(dx,dy) in enumerate(shp): I[(y+dy)%S,(x+dx)%S]=t if i<2 else max(0,t-1); A[(y+dy)%S,(x+dx)%S]=True
        if t>=n-2: I[(y+2)%S,(x+1)%S]=max(0,I[(y+2)%S,(x+1)%S]-1)
    H=np.zeros((S,S),bool); need=int(hole*256)
    while H.sum()<need: 
        x,y=r.integers(0,S,2)
        if I[y,x]<=1 or r.random()<.06: H[y,x]=True; H[y,(x+1)%S]|=r.random()<.5; H[(y+1)%S,x]|=r.random()<.4
    return rgba(I,p,np.where(H,0,255))
LV={'oak':['#83ad6b','#94bd77','#a6cc86','#b9da97','#cce8ab'],'pine':['#4a7a6a','#578a78','#669a86','#78ab95','#8fbda7'],'cherry':['#efb3cd','#f4c1d7','#f8cfe0','#fbdce9','#fee8f1','#fff4f9'],'chinar':['#a8321f','#c4471f','#dd6424','#ee852f','#f7a843','#fcc75f'],'gold':['#b9761a','#d28f1f','#e6a92b','#f3c243','#fad868'],'jungle':['#4f8a52','#5e9b5c','#70ad69','#85be78','#9dd08c'],'palm':['#5f9a58','#70ac64','#83bd72','#98cd83','#b1dd98'],'tea':['#5c9560','#6ca56b','#7db678','#91c788','#a9d79c'],'bush':['#6f9f6a','#7fb077','#91c186','#a5d197','#bbe0ab'],'mari':['#c25a0c','#dd7310','#ee8b16','#f9a51f','#ffc23a']}
for n,c in LV.items(): put('leaf_'+n,leaves(n,c)); 
def solidleaf(n): B=T['leaf_'+n].copy(); m=B[...,3]==0; B[m,:3]=h2(LV[n][0])*.72; B[...,3]=255; return B
for n in LV: put('leafs_'+n,solidleaf(n))
# ---- water, lava, paint --------------------------------------------------------------------------
def water(seed,cols,n=7):
    p=ramp(*cols); r=R(seed); I=np.full((S,S),1)
    for _ in range(n):
        x,y=r.integers(0,S,2); L=r.integers(3,7); v=r.choice([0,2,2]); I[y,(x+np.arange(L))%S]=v
        if v==2: I[(y+1)%S,(x+1+np.arange(max(1,L-3)))%S]=3 if r.random()<.4 else 2
    return rgba(I,p)
put('water',water('w',['#3f8fc4','#4aa0d2','#66b6e0','#a5dbf2'])); put('greenwater',water('gw',['#2f8577','#3a9685','#52ad99','#93d6c4']))
B=np.zeros((S,S,4),np.uint8); B[...,3]=255; r=R('fall'); p=ramp('#5fb0de','#7cc4ea','#a9def6','#dff5ff')
for x in range(S):
    y=0; v=r.choice([0,1,1,2]); 
    while y<S: L=r.integers(3,8); B[y:y+L,x,:3]=p[np.clip(v+r.choice([-1,0,1]),0,3)]; y+=L
put('fall',B)
def lava(): 
    p=ramp('#7a1f0c','#b8390f','#e2611a','#f9912a','#ffc64a','#ffe98a'); I,_=cobble('lava','#ffffff',k=8,sp=.2); J=np.where(I==0,5,np.where(I<=2,3,np.where(I<=3,2,1))); return rgba(J,p)
put('lava',lava())
# ---- light ---------------------------------------------------------------------------------------
def glowblock(seed,cols): p=ramp(*cols); I,_=cobble(seed,'#888888',k=7); return rgba(np.clip((I*len(p)/7).astype(int),0,len(p)-1),p)
put('glow',glowblock('gl',['#c77a2a','#e8a23a','#f9c65a','#ffe28c','#fff6cf'])); put('glowblue',glowblock('gb',['#2a6fc7','#3a9ee8','#5ac8f9','#8ce9ff','#d8fbff'])); put('glowviolet',glowblock('gv',['#6a35c0','#8a50e0','#ac78f6','#cda6ff','#efe0ff'])); put('glowpink',glowblock('gp',['#c02a7a','#e0489a','#f674b8','#ffa6d4','#ffe0f0']))
W=np.zeros((S,S,4),np.uint8); W[...,3]=255; W[...,:3]=h2('#ffffff'); put('lamp',W.copy()); put('flat',W.copy())
r=R('grain'); g=np.ones((S,S))*243; 
for y in range(S):
    for x in range(S): g[y,x]+=r.choice([-7,-3,0,0,3,7,9])
F=np.zeros((S,S,4),np.uint8); F[...,:3]=np.clip(g,0,255)[...,None]; F[...,3]=255; put('grain',F)
def crystal(seed,h): 
    p=auto(h,7,.34,.04); I=np.zeros((S,S),int)
    for y in range(S):
        for x in range(S): I[y,x]=[2,4,6,5,3,2,1,3][((x+y//3)%8)]
    r=R(seed)
    for _ in range(10): x,y=r.integers(0,S,2); I[y,x]=6; I[(y+1)%S,x]=5
    return rgba(I,p)
put('amethyst',crystal('am','#9a6ee0')); put('cyanite',crystal('cy','#4fc3e6')); put('rosequartz',crystal('rq','#f08cc0')); put('topaz',crystal('tz','#f3b13c'))
def circuit(seed,base='#1d1f3a',tr='#46f0ff',v=0):
    b=auto(base,5,.14,.02); o=rgba(strokes(seed,2,8,[1,3],2,5),b); c=h2(tr)
    def ln(pts): 
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
            for k in range(max(abs(x1-x0),abs(y1-y0))+1): o[y0+np.sign(y1-y0)*k,x0+np.sign(x1-x0)*k,:3]=c
    if v==0: ln([(7,0),(7,15)]); ln([(8,0),(8,15)])
    if v==1: ln([(0,7),(15,7)]); ln([(0,8),(15,8)])
    if v==2: ln([(7,0),(7,15)]); ln([(8,0),(8,15)]); ln([(0,7),(15,7)]); ln([(0,8),(15,8)]); o[5:11,5:11,:3]=b[4]; o[6:10,6:10,:3]=c
    if v==3: 
        for x in (2,6,10,14): ln([(x,2),(x,13)]); o[3:5,x-1:x+1,:3]=h2('#ffd166')
    if v==4: o[3:13,3:13,:3]=b[0]; o[5:11,5:11,:3]=c; o[6:10,6:10,:3]=np.minimum(255,c+90); 
    return o
for v,n in enumerate(('cv','ch','cx','cports','cnode')): put(n,circuit(n,v=v)); put(n+'2',circuit(n+'2',tr='#ff7ad9',v=v))
# ---- made things ---------------------------------------------------------------------------------
def shelf(seed):
    o=T['plank_teak'].copy(); r=R(seed); cs=['#b63a34','#2f6fb0','#e0a83a','#3f8f5a','#7a4fa8','#d8d2c2','#1f4a80','#d9702f','#8c2f4a']; e=h2('#4a2f1c')
    for y0 in (1,9):
        o[y0:y0+6,1:15,:3]=e; x=1
        while x<15:
            w=int(r.choice([1,2,2,3])); w=min(w,15-x); hgt=int(r.integers(4,7)); c=h2(r.choice(cs)); o[y0+6-hgt:y0+6,x:x+w,:3]=c; o[y0+6-hgt:y0+6,x,:3]=np.minimum(255,c*1.22); 
            if w>1: o[y0+6-hgt+1,x:x+w,:3]=h2('#f0dca0') if r.random()<.5 else c*.8
            x+=w+(1 if r.random()<.18 else 0)
    return o
put('shelf',shelf('sh')); put('shelf2',shelf('sh2')); put('shelf3',shelf('sh3'))
def pane(frame,g1,g2): 
    o=np.zeros((S,S,4),np.uint8); o[...,3]=255; o[...,:3]=h2(g1); 
    for k in range(5): 
        for y in range(S):
            x=(3+k-y//1)%16
            if 3<=x<6: pass
    for y in range(2,14):
        for x in range(2,14):
            if (x+y)%13 in (4,5): o[y,x,:3]=h2(g2)
    o[:1]=o[-1:]=(*h2(frame),255); o[:,:1]=o[:,-1:]=np.array((*h2(frame),255)); o[7:9]=(*h2(frame),255); o[:,7:9]=(*h2(frame),255); return o
put('window',pane('#f7f2e6','#7fb4d6','#b9dcef')); put('windowwarm',pane('#6a4630','#ffd98a','#fff0c2')); put('windowblue',pane('#2f5c8c','#9fd0ea','#d4eefa')); put('windowdark',pane('#4a3527','#31445e','#48607e'))
def hay():
    p=ramp('#b98a2a','#cf9f34','#e0b443','#ecc65a','#f6d97a'); I=np.zeros((S,S),int); r=R('hay')
    for x in range(S): I[:,x]=r.choice([1,2,3,3,2],S)
    I[3:5]=0; I[11:13]=0; return rgba(I,p)
put('hay',hay())
def path(): I,p=stone('path','#c9a877',m=9); return rgba(I,p)
put('path',path()); I,p=cobble('ballast','#9a948f',k=16,sp=.2); put('ballast',rgba(I,p)); I,p=cobble('pave','#d8cbb4',k=10,sp=.12); put('pave',rgba(I,p)); I,p=cobble('gravel','#a7a19b',k=14,sp=.16); put('gravel',rgba(I,p))
I=np.zeros((S,S),int); p=ramp('#5c3c26','#704a30','#84593b')
for y in range(S): I[y]=[0,1,2,1][y%4]
put('soil',rgba(I,p))
put('ice',rgba(strokes('ice',2,9,[1,3,3,4],3,7,.6),auto('#a4d6f2',5,.09,.03))); put('obsidian',rgba(strokes('ob',1,10,[0,2,3],2,4),auto('#241c38',5,.3,.02)))
def wool(seed,h): p=auto(h,5,.08,.015); I=np.fromfunction(lambda y,x:2+((x+2*y)%4==0)*1-((x+2*y)%4==2)*1,(S,S),dtype=int).astype(int); return rgba(I,p)
for n,h in (('w_red','#d23c3c'),('w_white','#f4f1ea'),('w_yellow','#f5c531'),('w_blue','#3f7ecb'),('w_green','#49a45c'),('w_orange','#f08b30'),('w_pink','#ec7fae')): put(n,wool(n,h))
# petals of a giant flower-carpet: marigold, rose, lotus white, aparajita blue, leaf green
for n,h in (('fl_mari','#f59a1b'),('fl_yellow','#fbd23a'),('fl_rose','#e2386e'),('fl_white','#fbf6ea'),('fl_blue','#4b62d6'),('fl_green','#4f9a48'),('fl_violet','#9253c9'),('fl_pink','#f48fb6')):
    p=auto(h,6,.16,.03); r=R(n); I=np.full((S,S),1)
    for j in range(4):
        for i in range(4):
            x=i*4+(2 if j%2 else 0); y=j*4; 
            for (dx,dy,v) in ((1,0,4),(0,1,3),(1,1,5),(2,1,3),(1,2,2),(2,0,3),(0,0,2),(2,2,1),(0,2,1)): I[(y+dy)%S,(x+dx)%S]=v
    put(n,rgba(I,p))
# ---- plants (cut-outs) ---------------------------------------------------------------------------
def plant(rows,pal): return draw(rows,pal)
gp={'a':'#86b070','b':'#9cc47f','c':'#b4d694','d':'#d0eab0'}
def blades(seed,n,hmin,hmax,pal=gp):
    r=R(seed); o=np.zeros((S,S,4),np.uint8); ks=list(pal.values())
    for i in range(n):
        x=float(r.integers(1,15)); h=int(r.integers(hmin,hmax+1)); lean=r.uniform(-.28,.28); t=r.integers(0,2)
        for k in range(h): X=int(round(x+lean*k*k/h*1.6)); 
        for k in range(h):
            X=int(round(x+lean*k*k/h*1.6)); 
            if 0<=X<S: o[S-1-k,X]=(*h2(ks[min(3,t+int(k/h*2.6))]),255)
    return o
put('tall1',blades('t1',11,6,12)); put('tall2',blades('t2',13,5,10)); put('tall3',blades('t3',9,9,15)); put('drygrass',blades('dg',10,5,11,{'a':'#a8853e','b':'#c39d4c','c':'#dcb861','d':'#efd384'})); put('reed',blades('rd',8,11,16,{'a':'#5a8a44','b':'#74a352','c':'#93bb63','d':'#c6b06a'}))
def flower(name,rows,pal): put(name,plant(['.'*16]*(16-len(rows))+rows,{**{'g':'#4f8f3e','h':'#74b04e','k':'#3a7232'},**pal}))
flower('f_poppy',['.....rr.rr......','....rRRrRRr.....','....rRRyRRr.....','.....rRRRr......','......rrr.......','.......g........','.......g........','....h..g........','.....h.g..h.....','......hg.h......','.......gh.......','.......g........'],{'r':'#c8332e','R':'#ec5a4a','y':'#3a1a1a'})
flower('f_mari',['.....oooo.......','....oOyOOo......','...oOyOyOOo.....','...oOOyOyOo.....','....oOOOOo......','.....oooo.......','.......g........','...hh..g........','....hhhg..hh....','.......ghhh.....','.......g........','.......g........'],{'o':'#d9660f','O':'#f7941d','y':'#ffc53a'})
flower('f_blue',['......b.b.......','....bBbBbB......','.....BwBw.......','....bBbBbB......','......b.b.......','.......g........','.......g........','.....h.g........','......hg.h......','.......gh.......','.......g........'],{'b':'#3a56c8','B':'#6f8cf0','w':'#e6ecff'})
flower('f_white',['......ww........','....wwwwww......','....wwyyww......','....wwyyww......','....wwwwww......','......ww........','.......g........','....h..g........','.....h.g.h......','......hgh.......','.......g........'],{'w':'#ffffff','y':'#f7c52f'})
flower('f_pink',['......p.........','.....pPp........','....pPPPp.......','...pPPqPPp......','....PPPPP.......','.....qPq........','.......g........','.......g..h.....','...h...g.h......','....h..gh.......','.....h.g........','......hg........','.......g........'],{'p':'#f7a8cc','P':'#ee7db0','q':'#d6528f'})
flower('f_yellow',['.......y........','.....yyYyy......','....yYYYYYy.....','.....yyYyy......','.......y........','.......g........','.......g........','.....h.g.h......','......hgh.......','.......g........'],{'y':'#f0b429','Y':'#ffdd55'})
flower('f_violet',['.....v..........','....vVv..v......','....VvV.vVv.....','.....g..VvV.....','..v..g...g......','.vVv.g...g......','.VvV.g..g.......','..g..g..g.......','..g..g.g........','...g.g.g........','....ggg.........','.....g..........'],{'v':'#a873e0','V':'#cfa8f7'})
flower('fern',['.......h........','..h...hgh...h...','.hgh...g...hgh..','..ghh..g..hhg...','...ghh.g.hhg....','....ghhghhg.....','.h...ghghg...h..','.hhh..ggg..hhh..','..gghhgggghhg...','....gggggggg....','......ggg.......','.......g........'],{})
flower('vine',['h.g..h..g...gh..','gh.g.gh..g.h.g..','.g..h.g.h.gh..g.','h.g.gh..gh.g.h..','.gh..g.h.g..gh..','..g.h.g..gh..g..','h..gh..g..g.h...','.g..g.h.g..gh...','g..h...g..h..g..','..g..h..g..g....','h..g..g....h.g..','.g....h.g...g...','...h..g....h....','g......h..g.....','..g...g.........','......h....g....'],{})
flower('lily',['................','....hhhhhh......','..hhhhhghhhh....','.hhghhhghhhgh...','.hhhghhghhghh...','hhhhhghghghhhh..','hhhhhhgghhhhhh..','hgggggggggggh...','hhhhhhgghhhh....','.hhhhghghghh..p.','.hhhghhghhghh.pP','..hghhhghhhgh.p.','...hhhhghhhh....','.....hhhhh......','................','................'],{'p':'#f5b5d2','P':'#ffffff'})
flower('sapling',['......P.........','....pPPPp.......','...pPPqPPp......','..pPPPPPPPp.....','..PPqPPPqPP.....','...pPPPPPp......','.....pPp........','......bb........','......bB........','......bb........','......bB........'],{'p':'#f2a0bf','P':'#f9bbd1','q':'#e786ab','b':'#5a3038','B':'#7a4650'})
flower('wheat',['..y..y...y..y...','.yYy.Yy.yYy.Yy..','..Y.yYy..Y.yYy..','.yYy.Y..yYy.Y...','..Y..Yy..Y..Yy..','..w.w.w..w.w.w..','..w.w.w..w.w.w..','..w.ww...w.ww...','..w.w....w.w....','..w.w.w..w.w.w..','...ww.w...ww.w..','..w.ww...w.ww...','..w.w....w.w....'],{'y':'#d9a12c','Y':'#f3c955','w':'#b98d33'})
# rails seen from above for buffers and yards, cloth bunting, marigold string, banners
def garland(seed,cols):
    o=np.zeros((S,S,4),np.uint8); 
    for x in range(S):
        c=h2(cols[(x//4)%len(cols)]); k=[0,1,1,0][x%4]
        for y in range(5,11): 
            if k or 6<=y<=9: o[y,x]=(*np.clip(c*(1.12 if y<7 else .95 if y<9 else .78),0,255),255)
    return o
put('garland',garland('g',['#f7941d','#ffc53a'])); put('garland2',garland('g2',['#e2386e','#fbf6ea','#f7941d']))
def bunting(cols):
    o=np.zeros((S,S,4),np.uint8); o[0]=(*h2('#f5efe0'),255)
    for i in range(4):
        c=h2(cols[i%len(cols)])
        for y in range(1,8):
            w=2-(y-1)//3 if y>1 else 2
            for x in range(4*i+2-w,4*i+2+w): o[y,x%S]=(*np.clip(c*(1.1 if x<4*i+2 else .92),0,255),255)
    return o
put('bunting',bunting(['#e2386e','#ffc53a','#2f8fcf','#49a45c'])); put('flags',bunting(['#3f7ecb','#f4f1ea','#d23c3c','#49a45c']))
def petals(seed,cols,n):
    r=R(seed); o=np.zeros((S,S,4),np.uint8)
    for _ in range(n):
        x,y=r.integers(0,S-1,2); c=h2(cols[r.integers(0,len(cols))]); o[y,x]=(*c,255); o[y,(x+1)%S]=(*np.minimum(255,c*1.06),255)
        if r.random()<.6: o[(y+1)%S,x]=(*(c*.9),255)
    return o
put('petals1',petals('p1',['#ffd3e2','#f9b4cc','#ffe6ee','#f39abb'],16)); put('petals2',petals('p2',['#ffd3e2','#f9b4cc','#ffe6ee','#f39abb'],30)); put('petals3',petals('p3',['#f7941d','#ffc53a','#e2386e'],22))
def _grey(n,lo,hi):
    a=T[n].copy(); g=a[...,:3].astype(float).mean(-1); g=(g-g.min())/max(1,g.max()-g.min()); v=np.round((lo+(hi-lo)*g)/6)*6; a[...,:3]=v[...,None]; return a
put('paint',_grey('water',232,255)); put('paintfall',_grey('fall',206,255))
NAMES=list(T); IDX={n:i for i,n in enumerate(NAMES)}
def srgb2lin(c): c=np.asarray(c,float)/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
AVG={n:(srgb2lin(a[...,:3])*(a[...,3:]>0)).sum((0,1))/max(1,(a[...,3]>0).sum()) for n,a in T.items()}
def sheet(path,cols=20,z=5):
    from PIL import Image,ImageDraw
    rows=-(-len(NAMES)//cols); W=S*z+8; im=Image.new('RGB',(cols*W,rows*(W+10)),'#7ea6c8'); d=ImageDraw.Draw(im)
    for i,n in enumerate(NAMES): t=Image.fromarray(T[n]).resize((S*z,S*z),0); x=(i%cols)*W+4; y=(i//cols)*(W+10)+4; im.paste(t,(x,y),t); d.text((x,y+S*z),n[:13],fill='#0a2a55')
    im.save(path)
if __name__=='__main__': print(len(NAMES)); sheet('../out/tex.png')
