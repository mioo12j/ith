"""Things that grow and things that are built."""
from vox import *
# ---- growing ----
PINKS=[tints('#ffffff','#fff6fa',6),tints('#fff4f9','#ffe6f1',6),tints('#ffe6f1','#fdd4e6',6)]
def blob(I,x,y,z,rx,ry,rz,n,tn=(0,),seed=0,rough=.34,flat=.55,keep=True):
    x0,x1=int(x-rx-1),int(x+rx+2); y0,y1=int(y-ry-1),int(y+ry+2); z0,z1=int(z-rz-1),int(z+rz+2); r=rng((I.name,seed,round(x),round(z))); 
    for X in range(max(0,x0),min(I.W,x1)):
        for Z in range(max(0,z0),min(I.D,z1)):
            for Y in range(max(0,y0),min(I.H,y1)):
                dy=(Y-y)/ry; 
                if dy<-flat: continue
                q=((X-x)/rx)**2+dy*dy+((Z-z)/rz)**2+(r.random()-.5)*rough
                if q<1 and (not keep or not I.b[X,Y,Z] or LIQ[I.b[X,Y,Z]]): I.b[X,Y,Z]=ID[n]; I.t[X,Y,Z]=tn[int(r.integers(0,len(tn)))]; I.r[X,Y,Z]=0
def limb(I,p,q,n,th=1.0,r=0):
    p=np.array(p,float);q=np.array(q,float); L=int(max(abs(q-p))*1.6)+1
    for k in range(L+1):
        c=p+(q-p)*k/L; 
        if th<=1: I.set(round(c[0]),round(c[1]),round(c[2]),n,r=r)
        else:
            t=th*(1-.35*k/L)
            for dx in range(-2,3):
                for dz in range(-2,3):
                    if dx*dx+dz*dz<=t*t: I.set(round(c[0])+dx,round(c[1]),round(c[2])+dz,n)
def carpet(I,x,z,r,tex=('petals1','petals2'),p=.75):
    g=rng((I.name,'c',int(x),int(z)))
    for X in range(int(x-r),int(x+r)+1):
        for Z in range(int(z-r),int(z+r)+1):
            d=math.hypot(X-x,Z-z)/r
            if d<1 and g.random()<p*(1.15-d):
                y=I.top(X,Z)
                if y>0 and I.b[X,y,Z] in(ID['grass'],ID['path'],ID['pave'],ID['snow'],ID['snowgrass']) and I.get(X,y+1,Z)==0: I.box(X,y+1,Z,X+1,y+1+1/16,Z+1,tex[1 if d<.55 else 0],skip='yxXzZ',occ=False)
def cherry(I,x,z,h=9,r=5,seed=0,y=None,lean=None,wood='log_cherry',leaf='leaf_cherry',pal=PINKS,puffs=6,ground=True,flat=.5):
    if y is None and I.top(x,z)<0: return
    g=rng((I.name,'ch',x,z,seed)); y=I.top(x,z)+1 if y is None else y; a=g.random()*6.28 if lean is None else lean; b=np.array((x+math.cos(a)*h*.18,y+h*.5,z+math.sin(a)*h*.18)); limb(I,(x,y-1,z),b,wood,1.5 if h>8 else 1.0); t=np.array((x+math.cos(a)*h*.05,y+h*.86,z+math.sin(a)*h*.05)); limb(I,b,t,wood,1.2 if h>9 else 1)
    if h>8:
        for k in range(4): I.set(x+[1,-1,0,0][k],y,z+[0,0,1,-1][k],wood,soft=True)
    P=[(t[0],t[1]+r*.30,t[2],r*.86,r*.62,1)]
    for k in range(puffs):
        an=a+k/puffs*6.283+g.uniform(-.3,.3); rr=r*g.uniform(.72,1.02); e=(b[0]+math.cos(an)*rr,y+h*g.uniform(.60,.86),b[2]+math.sin(an)*rr); limb(I,b+(t-b)*g.uniform(0,.6),e,wood); P.append((*e,r*g.uniform(.52,.72),r*g.uniform(.36,.5),0 if g.random()<.3 else 1 if g.random()<.6 else 2))
    for i,(X,Y,Z,R_,ry,c) in enumerate(P): blob(I,X,Y+.4,Z,R_,max(1.6,ry),R_,leaf,pal[c],i+seed*10,flat=flat)
    for X,Y,Z,R_,ry,c in P[1:]:                                    # strands that hang below
        for _ in range(int(R_*1.4)):
            X1=int(X+g.uniform(-R_,R_)*.8); Z1=int(Z+g.uniform(-R_,R_)*.8); Y1=int(Y-ry*.4)
            for q in range(int(g.integers(1,4))):
                if I.get(X1,Y1+1-q,Z1)==ID[leaf] and I.get(X1,Y1-q,Z1)==0: I.set(X1,Y1-q,Z1,leaf,int(pal[2][0]))
    if ground: carpet(I,b[0],b[2],r*1.7)
def pine(I,x,z,h=11,snow=0,y=None,leaf='leaf_pine',t=None):
    if y is None and I.top(x,z)<0: return
    g=rng((I.name,'pi',x,z)); y=I.top(x,z)+1 if y is None else y; tt=tints('#ffffff','#cfe2d2',5) if t is None else t
    for k in range(h): I.set(x,y+k,z,'log_pine')
    lv=int(h*.24); R=max(2.2,h*.30)
    for Y in range(y+lv,y+h+2):
        f=1-(Y-y-lv)/(h+2-lv); w=(Y-y-lv)%3; r=R*f*(1.0 if w==0 else .72 if w==1 else .5)+.35
        for X in range(int(x-r-1),int(x+r+2)):
            for Z in range(int(z-r-1),int(z+r+2)):
                d=math.hypot(X-x,Z-z)+g.uniform(-.35,.35)
                if d<=r and I.get(X,Y,Z)==0:
                    I.set(X,Y,Z,leaf,int(g.choice(tt)))
    if snow:
        for X in range(int(x-R-1),int(x+R+2)):
            for Z in range(int(z-R-1),int(z+R+2)):
                for Y in range(y+h+2,y,-1):
                    if I.get(X,Y,Z)==ID[leaf]:
                        if g.random()<snow and I.get(X,Y+1,Z)==0: I.box(X,Y+1,Z,X+1,Y+1+g.integers(3,6)/16,Z+1,'snow',skip='y')
                        break
def palm(I,x,z,h=9,y=None,lean=None):
    g=rng((I.name,'pa',x,z)); y=I.top(x,z)+1 if y is None else y; a=g.random()*6.28 if lean is None else lean; tx=x;tz=z
    for k in range(h): q=(k/h)**1.8*h*.28; tx=x+math.cos(a)*q; tz=z+math.sin(a)*q; I.set(round(tx),y+k,round(tz),'log_palm')
    tx,tz,ty=round(tx),round(tz),y+h; I.set(tx,ty,tz,'leaf_palm')
    for k in range(9):
        an=k/9*6.283+g.uniform(-.15,.15); L=g.uniform(4,5.6)
        for q in np.linspace(.6,L,int(L*2)): I.set(round(tx+math.cos(an)*q),round(ty+1.1*math.sin(q/L*3.0)-max(0,q-L*.45)*.75),round(tz+math.sin(an)*q),'leaf_palm',soft=True)
    for k in range(3): I.box(tx+.3+[.6,-.5,.1][k],ty-.55,tz+.3+[.1,.2,-.6][k],tx+.75+[.6,-.5,.1][k],ty-.1,tz+.75+[.1,.2,-.6][k],'log_palm')
def jungletree(I,x,z,h=16,r=6,y=None):
    g=rng((I.name,'ju',x,z)); y=I.top(x,z)+1 if y is None else y; limb(I,(x,y-1,z),(x+g.uniform(-1,1),y+h,z+g.uniform(-1,1)),'log_jungle',2.0)
    for k in range(6): a=k*1.047+.3; [I.set(round(x+math.cos(a)*q),y+max(0,3-q),round(z+math.sin(a)*q),'log_jungle') for q in (1,2,3)]
    tt=[tints('#ffffff','#dff0c8',5),tints('#e4f2cf','#bfe0a4',5)]
    for k in range(5): a=k*1.2566+g.random(); rr=r*(.55 if k else 0); Y=y+h+(1.5 if not k else g.uniform(-3,.5)); limb(I,(x,y+h*.72,z),(x+math.cos(a)*rr,Y,z+math.sin(a)*rr),'log_jungle'); blob(I,x+math.cos(a)*rr,Y+1,z+math.sin(a)*rr,r*.66,r*.36,r*.66,'leaf_jungle',tt[k%2],k,flat=.45)
    vines(I,x,z,r+2,.22)
def vines(I,x,z,r,p=.2,lmax=7,tex='vine'):
    g=rng((I.name,'v',x,z)); r=int(r)
    for X in range(int(x-r),int(x+r)+1):
        for Z in range(int(z-r),int(z+r)+1):
            if not(0<=X<I.W and 0<=Z<I.D) or g.random()>p: continue
            for Y in range(I.H-2,1,-1):
                if LEAFM[I.b[X,Y,Z]] and I.b[X,Y-1,Z]==0:
                    for q in range(int(g.integers(2,lmax))):
                        if I.get(X,Y-1-q,Z)!=0: break
                        I.cross(X,Y-1-q,Z,tex,w=14,h=16,sway=1)
                    break
def bush(I,x,z,r=1.6,leaf='leaf_bush',t=None):
    y=I.top(x,z)+1
    if y<1: return
    blob(I,x,y+.2,z,r,r*.8,r,leaf,tints('#ffffff','#d8ecc6',4) if t is None else t,3,flat=.6)
FLW=('f_pink','f_white','f_yellow','f_blue','f_violet','f_poppy')
def flora(I,dens=.30,flowers=FLW,fd=.10,on=('grass',),tall=('tall1','tall2','tall3'),tn=None,mask=None):
    """meadow: grass everywhere, flowers in drifts of one kind"""
    g=rng((I.name,'flora')); on={ID[o] for o in on}; tn=tn if tn is not None else tints('#ffffff','#d5e8b8',6)
    nz=fbm(*np.meshgrid(np.arange(I.W)/9,np.arange(I.D)/9,indexing='ij'),s=5); kd=noise(*np.meshgrid(np.arange(I.W)/7+90,np.arange(I.D)/7,indexing='ij'),s=8)
    for X in range(I.W):
        for Z in range(I.D):
            if I.noflora[X,Z] or (mask is not None and not mask[X,Z]): continue
            y=I.top(X,Z)
            if y<0 or I.b[X,y,Z] not in on or I.get(X,y+1,Z)!=0: continue
            q=g.random(); f=fd*(1+3*max(0,nz[X,Z]))
            if q<f: I.cross(X,y+1,Z,flowers[int((kd[X,Z]*.5+.5)*len(flowers)*1.6)%len(flowers)],dx=g.uniform(-3,3),dz=g.uniform(-3,3))
            elif q<f+dens*(1+.8*nz[X,Z]): I.cross(X,y+1,Z,tall[int(g.integers(0,len(tall)))],int(g.choice(tn)),dx=g.uniform(-3,3),dz=g.uniform(-3,3))
def rock(I,x,y,z,r=1.5,n='stone'): blob(I,x,y,z,r,r*.75,r,n,(0,),1,.3,1,keep=False)
# ---- ground ----
GRASS=tints('#fdfff0','#d3ecc2',14)
def island(I,cx,cz,rx,rz,ground=30,depth=22,hf=None,top='grass',sub='dirt',rock_='stone',seed=1,edge=.30,gt=None,strat=None,subn=3,rough=1.0):
    """a floating piece of land. hf(x,z,edge01)->height above ground. returns height map (-1 outside)"""
    X,Z=np.meshgrid(np.arange(I.W),np.arange(I.D),indexing='ij'); a=np.arctan2((Z-cz)/rz,(X-cx)/rx); d=np.hypot((X-cx)/rx,(Z-cz)/rz); w=1+edge*(fbm(np.cos(a)*1.6+seed*9,np.sin(a)*1.6,seed,3)*1.0)+.05*fbm(X/5,Z/5,seed+3,2); e=1-d/w; inside=e>0
    h=ground+(hf(X,Z,e) if hf else 0); h=np.round(h).astype(int); und=depth*np.clip(e,0,1)**.62*(.72+.5*fbm(X/11,Z/11,seed+7,3))+fbm(X/3.2,Z/3.2,seed+9,2)*3.4*rough+2.2; low=np.round(ground-1-np.maximum(1,und)).astype(int); gt=GRASS if gt is None else gt; tn=np.clip((fbm(X/17,Z/17,seed+11,3)*.5+.5)*len(gt)+(rng((I.name,'tn')).random(X.shape)-.5)*2.2,0,len(gt)-1).astype(int); sv=fbm(X/8,Z/8,seed+15,2); hm=np.where(inside,h,-1)
    for x,z in zip(*np.nonzero(inside)):
        t=min(h[x,z],I.H-1); lo=max(0,min(low[x,z],t)); 
        if strat: 
            for y in range(lo,t+1): I.b[x,y,z]=ID[strat[int((y+sv[x,z]*2.2)//2)%len(strat)]]
        else: I.b[x,lo:t+1,z]=ID[rock_]; dd=subn+int(sv[x,z]*2); I.b[x,max(lo,t-dd):t+1,z]=ID[sub]
        I.b[x,t,z]=ID[top]; 
        if top=='grass': I.t[x,t,z]=gt[tn[x,z]]
    I.hm=hm; I.edge=e; I.gnd=ground; return hm
def ores(I,items,p=.012,base=('stone','deep','slate','basalt')):
    g=rng((I.name,'ore')); bs=[ID[b] for b in base]; xs=np.argwhere(np.isin(I.b,bs)); 
    for i in np.nonzero(g.random(len(xs))<p)[0]:
        n=items[int(g.integers(0,len(items)))]; x,y,z=xs[i]
        for _ in range(int(g.integers(2,6))):
            if I.ok(x,y,z) and I.b[x,y,z] in bs: I.b[x,y,z]=ID[n]
            x,y,z=x+g.integers(-1,2),y+g.integers(-1,2),z+g.integers(-1,2)
def roots(I,n=26,y1=None,tex='vine'):
    """roots and moss trailing from the underside"""
    g=rng((I.name,'rt')); xs=np.argwhere(I.hm>=0)
    for i in g.integers(0,len(xs),n):
        x,z=xs[i]; c=np.nonzero(OPAQ[I.b[x,:,z]])[0]; y=c[0]-1
        for q in range(int(g.integers(2,7))): I.cross(x,y-q,z,tex,w=13,h=16)
def ivy(I,n=40,lmax=9,tex='vine'):
    g=rng((I.name,'ivy')); W,D=I.W,I.D; c=[]
    for x in range(1,W-1):
        for z in range(1,D-1):
            if I.hm[x,z]<0: continue
            for d,(dx,dz) in enumerate(((1,0),(-1,0),(0,1),(0,-1))):
                if I.hm[x+dx,z+dz]<0: c.append((x,z,dx,dz))
    for i in g.permutation(len(c))[:n]:
        x,z,dx,dz=c[i]; t=I.hm[x,z]; L=int(g.integers(3,lmax))
        for q in range(L):
            if I.get(x,t-q,z)==0 or I.get(x+dx,t-q,z+dz)!=0: break
            o=.07
            if dx: I.quad((x+(1+o if dx>0 else -o),t-q,z+(1 if dx>0 else 0)),(0,0,-1 if dx>0 else 1),(0,1,0),tex,0,(0,0,16,16),0,0)
            else: I.quad((x+(0 if dz>0 else 1),t-q,z+(1+o if dz>0 else -o)),(1 if dz>0 else -1,0,0),(0,1,0),tex,0,(0,0,16,16),0,0)
def settint(I,x,y,z,t): I.t[x,y,z]=t
def flatten(I,x0,z0,x1,z1,y,top=None,clear=14,sub='dirt'):
    for x in range(max(0,x0),min(I.W,x1)):
        for z in range(max(0,z0),min(I.D,z1)):
            if I.hm[x,z]<0: continue
            I.b[x,y+1:y+1+clear,z]=0; t=I.top(x,z); 
            if t<y: I.b[x,max(0,t):y,z]=ID[sub]
            I.b[x,y,z]=ID[top] if top else ID['grass']; I.t[x,y,z]=GRASS[6] if not top else 0; I.hm[x,z]=y; I.noflora[x,z]=top is not None
def river(I,pts,w=2.2,depth=1,liq='water',bed='gravel',level=None):
    """carve a stream through control points (x,z); steps down with the land"""
    P=np.array(pts,float); out=[]
    for a,b in zip(P,P[1:]):
        for t in np.linspace(0,1,int(np.hypot(*(b-a))*2)+2): out.append(a+(b-a)*t)
    lv=10**6
    for (x,z) in out:
        rr=int(w+1.6); c=[I.hm[int(np.clip(x+i,0,I.W-1)),int(np.clip(z+j,0,I.D-1))] for i in range(-rr,rr+1) for j in range(-rr,rr+1) if i*i+j*j<=rr*rr]; c=[q for q in c if q>=0]
        if not c: continue
        lv=min(lv,min(c)) if level is None else level
        for X in range(int(x-w-1),int(x+w+2)):
            for Z in range(int(z-w-1),int(z+w+2)):
                if not(0<=X<I.W and 0<=Z<I.D) or I.hm[X,Z]<0: continue
                d=math.hypot(X-x,Z-z)
                if d<=w: 
                    if I.b[X,lv,Z]==ID[liq]: continue
                    I.b[X,lv+1:,Z]=np.where(LEAFM[I.b[X,lv+1:,Z]],I.b[X,lv+1:,Z],0); I.b[X,lv,Z]=ID[liq]; I.b[X,lv-depth:lv,Z]=ID[bed]; I.noflora[X,Z]=True; I.hm[X,Z]=lv
                elif d<=w+1.2 and I.top(X,Z)>lv+1: I.b[X,lv+2:,Z]=np.where(LEAFM[I.b[X,lv+2:,Z]],I.b[X,lv+2:,Z],0); I.b[X,lv+1,Z]=ID['grass']; I.t[X,lv+1,Z]=GRASS[4]; I.hm[X,Z]=lv+1
    return lv
def waterfall(I,cells,y,drop,out=(0,1),n='fall'):
    for (x,z) in cells:
        for k in range(drop): I.set(x+out[0],y-k,z+out[1],n)
# ---- building ----
def lamppost(I,x,y,z,h=3,c='charcoal',glow='lamp',arm=None,s=1.0):
    I.box(x+.32,y,z+.32,x+.68,y+.2,z+.68,c); I.box(x+.43,y,z+.43,x+.57,y+h,z+.57,c); I.box(x+.30,y+h,z+.30,x+.70,y+h+.5,z+.70,glow,tint('#ffe9b8'),glow=3); I.box(x+.24,y+h+.5,z+.24,x+.76,y+h+.6,z+.76,c); I.box(x+.40,y+h+.6,z+.40,x+.60,y+h+.74,z+.60,c); I.lamp(x+.5,y+h+.3,z+.5,'#ffcf8a',6*s,1.6*s)
def bench(I,x,y,z,axis='x',n='plank_cherrywood'):
    if axis=='x': 
        I.box(x,y+.40,z+.2,x+2,y+.5,z+.75,n); I.box(x,y+.55,z+.14,x+2,y+1,z+.22,n)
        for a in(.1,1.75): I.box(x+a,y,z+.25,x+a+.13,y+.4,z+.7,'charcoal')
    else:
        I.box(x+.2,y+.40,z,x+.75,y+.5,z+2,n); I.box(x+.14,y+.55,z,x+.22,y+1,z+2,n)
        for a in(.1,1.75): I.box(x+.25,y,z+a,x+.7,y+.4,z+a+.13,'charcoal')
def fence(I,pts,y=None,n='plank_painted'):
    for (x,z),(x1,z1) in zip(pts,pts[1:]):
        L=max(abs(x1-x),abs(z1-z)); dx=np.sign(x1-x); dz=np.sign(z1-z)
        for k in range(L+1):
            X,Z=x+dx*k,z+dz*k; Y=I.top(X,Z)+1 if y is None else y; I.box(X+.40,Y,Z+.40,X+.60,Y+1,Z+.60,n)
            if k<L: 
                for q in(.35,.72): I.box(X+.5 if dx else X+.44,Y+q,Z+.5 if dz else Z+.44,X+1.5 if dx else X+.56,Y+q+.14,Z+1.5 if dz else Z+.56,n)
def gable(I,x0,z0,x1,z1,y,tex,over=1,axis='x',step=.5,end=None,ridge=None):
    """a stepped pitched roof; ridge runs along axis"""
    if axis=='x': n=(z1-z0)/2+over; k=0
    else: n=(x1-x0)/2+over; k=0
    while k<n:
        h=y+k*1.0*1.0; a=k
        if axis=='x':
            I.box(x0-over,y+k*.75,z0-over+k,x1+over,y+k*.75+.75,min(z0-over+k+1,(z0+z1)/2),tex); I.box(x0-over,y+k*.75,max(z1+over-k-1,(z0+z1)/2),x1+over,y+k*.75+.75,z1+over-k,tex)
            if end and k>=over: 
                for X in (x0,x1-1): I.box(X,y+k*.75-.75*over*0,z0-over+k+1,X+1,y+k*.75+.75,z1+over-k-1,end)
        else:
            I.box(x0-over+k,y+k*.75,z0-over,min(x0-over+k+1,(x0+x1)/2),y+k*.75+.75,z1+over,tex); I.box(max(x1+over-k-1,(x0+x1)/2),y+k*.75,z0-over,x1+over-k,y+k*.75+.75,z1+over,tex)
            if end and k>=over:
                for Z in (z0,z1-1): I.box(x0-over+k+1,y+k*.75,Z,x1+over-k-1,y+k*.75+.75,Z+1,end)
        k+=1
    top=y+n*.75
    if ridge:
        if axis=='x': I.box(x0-over-.1,top-.12,(z0+z1)/2-.25,x1+over+.1,top+.18,(z0+z1)/2+.25,ridge)
        else: I.box((x0+x1)/2-.25,top-.12,z0-over-.1,(x0+x1)/2+.25,top+.18,z1+over+.1,ridge)
    return top
def string(I,a,b,sag=1.2,tex='flags',n=8,h=.5,t=0):
    """a sagging line of flags or marigolds between two points"""
    a=np.array(a,float);b=np.array(b,float); L=np.linalg.norm(b-a); n=max(2,int(L)); p=[a+(b-a)*k/n-np.array((0,4*sag*(k/n)*(1-k/n),0)) for k in range(n+1)]
    for q,r in zip(p,p[1:]): I.quad(q-np.array((0,h,0)),r-q,(0,h,0),tex,t,(0,0,16,round(16*h)),0,F_SWAY,(0,1,.3))
def arch(I,x0,x1,ybase,ytop,z0,z1,n='stonebrick',pier=2,crown=1):
    """one masonry arch spanning x0..x1"""
    c=(x0+x1)/2; r=(x1-x0)/2-pier/2
    for x in range(int(x0),int(x1)):
        d=abs(x+.5-c); yy=ytop-crown if d>r else ytop-crown-(r-math.sqrt(max(0,r*r-d*d)))
        lo=ybase if d>r else int(round(yy))
        I.fill(x,lo,z0,x+1,ytop+1,z1,n)
PXF=json.load(open(HERE+'/font.json')) if os.path.exists(HERE+'/font.json') else {}
def text(I,s,x,y,z,px=1/16,tex='charcoal',t=0,depth=1/16,face='z',align='c'):
    """pixel lettering, standing proud of a surface. face z: reads from +z"""
    w=sum(len(PXF[c][0])+1 for c in s)-1; cx=x-(w*px/2 if align=='c' else 0)
    for c in s:
        g=PXF[c]
        for r,row in enumerate(g):
            k=0
            while k<len(row):
                if row[k]=='#':
                    j=k
                    while j<len(row) and row[j]=='#': j+=1
                    yy=y+(len(g)-1-r-(3 if len(g)==13 else 0))*px; 
                    if face=='z': I.box(cx+k*px,yy,z,cx+j*px,yy+px,z+depth,tex,t,occ=False)
                    k=j
                else: k+=1
        cx+=(len(g[0])+1)*px
def textw(s): return sum(len(PXF[c][0])+1 for c in s)-1
HIN=json.load(open(HERE+'/hindi.json'))
def bitmap(I,rows,x,y,z,px,tex='charcoal',t=0,depth=1/16,align='c'):
    w=len(rows[0]); cx=x-(w*px/2 if align=='c' else 0)
    for r,row in enumerate(rows):
        k=0
        while k<w:
            if row[k]=='#':
                j=k
                while j<w and row[j]=='#': j+=1
                a=y+(len(rows)-1-r)*px; I.fq.append((np.array((cx+k*px,a,z+depth)),np.array(((j-k)*px,0,0)),np.array((0,px,0)),tex,t,(0,0,min(16,max(1,round((j-k)*px*16))),1),0,0,None)); k=j
            else: k+=1
def glyphs(s):
    g=[PXF[c] for c in s]; H=13; rows=['']*H
    for i,q in enumerate(g):
        q=q+['.'*len(q[0])]*(H-len(q))
        for r in range(H): rows[r]+=q[r]+('.' if i<len(g)-1 else '')
    while '#' not in rows[-1]: rows=rows[:-1]
    return rows
def board(I,x,y,z,name,key,w=7,h=3.2,post=1.6):
    """the yellow station board every Indian traveller knows"""
    I.box(x-w/2,y+post,z,x+w/2,y+post+h,z+.35,'yellow',tint('#ffe27a')); I.box(x-w/2-.12,y+post-.12,z-.05,x+w/2+.12,y+post,z+.4,'charcoal'); I.box(x-w/2-.12,y+post+h,z-.05,x+w/2+.12,y+post+h+.12,z+.4,'charcoal')
    for a in(x-w/2+.5,x+w/2-.9): I.box(a,y,z+.05,a+.4,y+post-.12,z+.3,'charcoal')
    hr=HIN[key]; px=min(1.35/len(hr),(w-.8)/len(hr[0])); bitmap(I,hr,x,y+post+h*.53,z+.35,px,'charcoal',tint('#30323c')); er=glyphs(name); px2=min(1.05/len(er),(w-.8)/len(er[0])); bitmap(I,er,x,y+post+h*.12,z+.35,px2,'charcoal',tint('#30323c'))
def hanging(I,x,y,z,c='leaf_cherry'): I.box(x+.2,y-.5,z+.2,x+.8,y-.1,z+.8,'plank_teak'); I.cross(x,y-.15,z,'f_pink',w=13,h=11); 
def station(I,x,y,z,L=26,name='INSPIRE',key='inspire',roof='tinred',brd=True):
    """hill-station halt. platform runs x..x+L at depth z..z+5, building behind it"""
    I.fill(x,y,z,x+L,y+1,z+5,'pave'); I.box(x,y+1,z+4.1,x+L,y+1.06,z+4.4,'yellow'); I.box(x,y+.8,z+5,x+L,y+1,z+5.15,'white')
    bx0,bx1,bz0,bz1=x+4,x+L-5,z-6,z+1; Y=y+1
    I.fill(bx0,y,bz0,bx1,y+1,bz1,'stonebrick'); I.fill(bx0,Y,bz0,bx1,Y+5,bz1,'plaster'); I.fill(bx0+1,Y,bz0+1,bx1-1,Y+5,bz1-1,'plank_oak')
    for a in list(range(bx0,bx1,4))+[bx1-1]: 
        for zz in (bz0,bz1-1): I.fill(a,Y,zz,a+1,Y+5,zz+1,'plank_painted')
    I.box(bx0-.1,Y+4.75,bz0-.1,bx1+.1,Y+5.05,bz1+.1,'plank_painted')
    k=0
    for a in range(bx0+1,bx1-2,4):
        if k%2: I.box(a+.5,Y,bz1-.02,a+2.5,Y+3,bz1+.12,'plank_teak',uvrot={4}); I.box(a+.7,Y+1.5,bz1+.1,a+2.3,Y+2.7,bz1+.16,'windowwarm'); I.box(a+2.1,Y+1.1,bz1+.12,a+2.25,Y+1.3,bz1+.24,'gold')
        else:
            I.box(a+.4,Y+1.2,bz1-.02,a+2.6,Y+3.3,bz1+.1,'windowwarm',glow=1); I.box(a+.2,Y+1,bz1,a+2.8,Y+1.2,bz1+.4,'plank_painted')
            for q in range(3): I.cross(a+.35+q*.75,Y+1.2,bz1-.32,['f_pink','f_white','f_mari'][q],w=10,h=10,sway=1)
        k+=1
    for zz in(bz0+2,): 
        for xx in(bx0-.1,bx1-.02): I.box(xx,Y+1.2,zz,xx+.12,Y+3.3,zz+2,'windowwarm',glow=1)
    top=gable(I,bx0,bz0,bx1,bz1,Y+5,roof,over=1,axis='x',end='plaster',ridge='plank_painted')
    # canopy over the platform with a white fretwork edge
    for k in range(3): I.box(bx0-1,Y+4.5-k*.22,bz1+k*1.25,bx1+1,Y+4.72-k*.22,bz1+(k+1)*1.25,roof)
    for a in np.arange(bx0-1,bx1+1,.5): I.box(a+.06,Y+3.62,bz1+3.62,a+.44,Y+4.06,bz1+3.74,'plank_painted')
    for a in range(bx0,bx1+1,5): I.box(a+.1,Y,bz1+3.2,a+.4,Y+4.1,bz1+3.5,'plank_painted'); I.box(a-.3,Y+3.3,bz1+3.28,a+.8,Y+3.5,bz1+3.42,'plank_painted'); I.box(a+.02,Y,bz1+3.12,a+.48,Y+.5,bz1+3.58,'navy')
    for a in range(bx0+2,bx1,5): hanging(I,a,Y+3.9,bz1+2.9); I.lamp(a+3,Y+3.6,bz1+2,'#ffcf8a',4,.8)
    # clock gable
    cx=(bx0+bx1)//2; I.box(cx-2,Y+5,bz1-1,cx+2,Y+8,bz1+.06,'plaster'); I.box(cx-2.1,Y+7.9,bz1-1.2,cx+2.1,Y+8.2,bz1+.2,'plank_painted'); gable(I,cx-2,bz1-3,cx+2,bz1,Y+8.2,roof,over=0,axis='z',end='plaster'); I.box(cx-1.1,Y+5.6,bz1,cx+1.1,Y+7.8,bz1+.15,'navy'); I.box(cx-.9,Y+5.8,bz1+.1,cx+.9,Y+7.6,bz1+.2,'white',glow=1); I.box(cx-.07,Y+6.7,bz1+.2,cx+.07,Y+7.35,bz1+.25,'navy'); I.box(cx-.07,Y+6.63,bz1+.2,cx+.5,Y+6.77,bz1+.25,'navy')
    bench(I,x+1,Y,z+2); bench(I,bx1+1,Y,z+2); 
    for a in(x+.5,x+L-1.5): lamppost(I,a,Y,z+3.4,3.2)
    if brd: board(I,x+L+4.5,y+1,z+3.2,name,key)
    I.noflora[max(0,x-1):x+L+1,max(0,z-8):z+6]=True; return Y
def track_ground(I,path,y,bed='ballast',half=2.4,clear=7):
    """path: [(x,z,railheight)] in local blocks. lays an embankment, a ballast shoulder, and clears the way"""
    done={}
    for (x,z,h) in path:
        for X in range(int(math.floor(x-half-1)),int(math.ceil(x+half+1))):
            for Z in range(int(math.floor(z-half-1)),int(math.ceil(z+half+1))):
                if not(0<=X<I.W and 0<=Z<I.D): continue
                d=math.hypot(X+.5-x,Z+.5-z)
                if d<=half+.6 and (X,Z) not in done or (X,Z) in done and d<done[(X,Z)][0]: done[(X,Z)]=(d,h)
    for (X,Z),(d,h) in done.items():
        if I.hm[X,Z]<0: continue
        b=h-.32; fy=int(math.floor(b)); t=I.top(X,Z)
        I.b[X,fy:min(I.H,fy+clear),Z]=0
        if t<fy-1: I.b[X,max(0,t):fy,Z]=ID['dirt']; 
        I.b[X,fy-1,Z]=ID['dirt'] if d<=half else ID['grass']; I.t[X,fy-1,Z]=GRASS[5] if d>half else 0; I.hm[X,Z]=fy-1
        fr=b-fy; hh=max(1,round((fr if d<1.5 else fr*.6)*16))/16
        if d<=half: I.box(X,fy,Z,X+1,fy+hh,Z+1,bed,skip='y')
        I.noflora[X,Z]=True
