"""Block world core: grids, noise, meshing, baking, packing."""
import numpy as np, ctypes, json, gzip, math, os, sys, time, zlib
from tex import T,IDX,NAMES,AVG,h2,srgb2lin
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=ctypes.CDLL(HERE+'/libbake.so'); OUT=os.path.join(HERE,'..','..','assets','world','')
os.makedirs(OUT,exist_ok=True)
rng=lambda s:np.random.default_rng(zlib.crc32(str(s).encode()))
# ---- tints: one shared palette, append only ----
PALF=HERE+'/pal.json'; PAL=json.load(open(PALF)) if os.path.exists(PALF) else ['#ffffff']
import fcntl
def tint(h):
    """index of a colour in the shared palette. append only, safe with several builders running"""
    if h is None: return 0
    h=h.lower()
    if h in PAL: return PAL.index(h)
    c=h2(h); near=lambda: np.array([np.abs(h2(p)-c).max() for p in PAL])
    if near().min()<=5: return int(near().argmin())
    with open(PALF+'.lock','w') as lk:
        fcntl.flock(lk,fcntl.LOCK_EX); q=json.load(open(PALF)) if os.path.exists(PALF) else ['#ffffff']; PAL[:]=q
        if h in PAL: return PAL.index(h)
        d=near()
        if d.min()<=5 or len(PAL)>=256: return int(d.argmin())
        PAL.append(h); json.dump(PAL,open(PALF+'.tmp','w')); os.replace(PALF+'.tmp',PALF); return len(PAL)-1
def mix(a,b,t): A,B=h2(a),h2(b); return '#%02x%02x%02x'%tuple(int(round(x)) for x in A+(B-A)*t)
def tints(a,b,n): return np.array([tint(mix(a,b,i/(n-1))) for i in range(n)],np.uint8)
# ---- blocks ----
REG=[None]; ID={'air':0}
F_NAT,F_FRINGE,F_SWAY,F_LIQ,F_FALL,F_LEAF,F_ROT,F_SELF=1,2,4,8,16,32,64,128      # flags byte
def reg(name,top,side=None,bot=None,kind='cube',glow=0,light=None,flags=0,opac=255,sideflags=None): REG.append(dict(name=name,tex=(side or top,side or top,top,bot or top,side or top,side or top),kind=kind,glow=glow,light=light,flags=flags,sideflags=flags if sideflags is None else sideflags,opac=opac)); ID[name]=len(REG)-1; return ID[name]
reg('grass','grass_top','grass_side','dirt',flags=F_NAT,sideflags=F_FRINGE); reg('snow','snow',flags=F_NAT); reg('snowgrass','snow','snow_side','dirt',flags=F_NAT,sideflags=0)
for n in ('dirt','stone','deep','granite','basalt','slate','limestone','darkrock','sand','cobble','mossrock','rubble','sandcobble','path','gravel','ballast','pave','ice','obsidian'): reg(n,n,flags=F_NAT)
for n in NAMES:
    if n.startswith('leafs_'): reg('leaf_'+n[6:],n,flags=F_NAT|F_LEAF,opac=205)
    if n.startswith('log_'): reg(n,'logtop_'+n[4:],n,'logtop_'+n[4:])
for n in NAMES:
    if n in ID or n.startswith(('leaf','log','f_','tall','grass_','snow')) or n in ('petals1','petals2','petals3','water','fall','greenwater','paint','paintfall','lava','drygrass','reed','fern','vine','lily','sapling','wheat','garland','garland2','bunting','flags','flat'): continue
    g={'glow':('#ffc877',9),'glowblue':('#5ad0ff',8),'glowviolet':('#b07cff',8),'glowpink':('#ff7ac8',8),'lamp':('#ffe2ae',8)}.get(n)
    reg(n,n,glow=3 if g else (2 if n[0]=='c' and n[1] in 'vhxpn' and n not in ('cobble','concrete','cream','charcoal','cherrywood','claybands','circuit') else 0),light=g)
reg('lava','lava',glow=3,light=('#ff7a2a',9),flags=F_NAT|F_LIQ)
reg('water','water',kind='liquid',flags=F_LIQ); reg('greenwater','greenwater',kind='liquid',flags=F_LIQ); reg('fall','fall',kind='fall',flags=F_FALL); reg('paint','paint',kind='liquid',flags=F_LIQ); reg('paintfall','paintfall',kind='fall',flags=F_FALL)
N=len(REG); OPAQ=np.zeros(N,bool); LIQ=np.zeros(N,bool); GLOW=np.zeros(N,np.uint8); LAY=np.zeros((N,6),np.uint8); FLG=np.zeros((N,6),np.uint8); OPC=np.zeros(N,np.uint8); ALB=np.zeros((N,3),np.float32)
for i,b in enumerate(REG):
    if not b: continue
    OPAQ[i]=b['kind']=='cube'; LIQ[i]=b['kind'] in('liquid','fall'); GLOW[i]=b['glow']; LAY[i]=[IDX[t] for t in b['tex']]; FLG[i]=[b['sideflags'],b['sideflags'],b['flags'],0,b['sideflags'],b['sideflags']]; OPC[i]=b['opac']; ALB[i]=np.mean([AVG[t] for t in b['tex']],0)
LOGS={ID[n] for n in ID if n.startswith('log_')}
DV=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]); UV=np.array([[0,0,-1],[0,0,1],[1,0,0],[1,0,0],[1,0,0],[-1,0,0]]); VV=np.array([[0,1,0],[0,1,0],[0,0,-1],[0,0,1],[0,1,0],[0,1,0]])
# ---- noise ----
def _g(ix,iy,s): h=(ix*374761393+iy*668265263+s*2147483647)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; a=(h&0xffff)/65535*2*np.pi; return np.cos(a),np.sin(a)
def noise(x,y,s=0):
    x=np.asarray(x,float); y=np.asarray(y,float); xi=np.floor(x).astype(np.int64); yi=np.floor(y).astype(np.int64); fx=x-xi; fy=y-yi; u=fx*fx*fx*(fx*(fx*6-15)+10); v=fy*fy*fy*(fy*(fy*6-15)+10)
    def d(i,j): a,b=_g(xi+i,yi+j,s); return a*(fx-i)+b*(fy-j)
    return ((d(0,0)*(1-u)+d(1,0)*u)*(1-v)+(d(0,1)*(1-u)+d(1,1)*u)*v)*1.5
def fbm(x,y,s=0,o=4,l=2.0,g=.5): a=1;t=0;f=1;n=0
def fbm(x,y,s=0,o=4,l=2.0,g=.5):
    t=0;a=1;f=1;n=0
    for i in range(o): t=t+a*noise(np.asarray(x)*f,np.asarray(y)*f,s+i*17); n+=a; a*=g; f*=l
    return t/n
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
class Isl:
    def __init__(s,W,H,D,name='isl'):
        s.W,s.H,s.D=W,H,D; s.name=name; s.b=np.zeros((W,H,D),np.uint16); s.t=np.zeros((W,H,D),np.uint8); s.r=np.zeros((W,H,D),np.uint8); s.bx=[]; s.cr=[]; s.fq=[]; s.objs=[]; s.lights=[]; s.noflora=np.zeros((W,D),bool); s.meta={}; s.rg=rng(name)
    def ok(s,x,y,z): return 0<=x<s.W and 0<=y<s.H and 0<=z<s.D
    def set(s,x,y,z,n,t=0,r=0,soft=False):
        x,y,z=int(x),int(y),int(z)
        if not s.ok(x,y,z) or (soft and s.b[x,y,z]): return
        s.b[x,y,z]=ID[n] if isinstance(n,str) else n; s.t[x,y,z]=t; s.r[x,y,z]=r
    def get(s,x,y,z): return s.b[x,y,z] if s.ok(x,y,z) else 0
    def fill(s,x0,y0,z0,x1,y1,z1,n,t=0,r=0):
        """inclusive-exclusive"""
        c=lambda v,m:int(min(m,max(0,v))); S=np.s_[c(x0,s.W):c(x1,s.W),c(y0,s.H):c(y1,s.H),c(z0,s.D):c(z1,s.D)]; s.b[S]=ID[n]; s.t[S]=t; s.r[S]=r
    def top(s,x,z,skipleaf=True):
        x,z=int(x),int(z)
        if not(0<=x<s.W and 0<=z<s.D): return -1
        c=s.b[x,:,z]; k=np.nonzero(OPAQ[c]&~(LEAFM[c] if skipleaf else False))[0]; return int(k[-1]) if len(k) else -1
    # sixteenths-of-a-block boxes, in block units
    def box(s,x0,y0,z0,x1,y1,z1,tex,t=0,glow=0,skip='',occ=True,uvrot=False): s.bx.append((round(x0*16),round(y0*16),round(z0*16),round(x1*16),round(y1*16),round(z1*16),tex,t,glow,skip,occ,uvrot))
    def slab(s,x,y,z,tex,t=0,top=False,h=.5): o=1-h if top else 0; s.box(x,y+o,z,x+1,y+o+h,z+1,tex,t)
    def stair(s,x,y,z,tex,d=0,t=0,steps=2):
        """d: which side is high. 0 +x, 1 -x, 2 +z, 3 -z"""
        for k in range(steps):
            a=k/steps; h=(k+1)/steps
            if d==0: s.box(x+a,y,z,x+a+1/steps,y+h,z+1,tex,t)
            if d==1: s.box(x+1-a-1/steps,y,z,x+1-a,y+h,z+1,tex,t)
            if d==2: s.box(x,y,z+a,x+1,y+h,z+a+1/steps,tex,t)
            if d==3: s.box(x,y,z+1-a-1/steps,x+1,y+h,z+1-a,tex,t)
    def cross(s,x,y,z,tex,t=0,w=16,h=16,dx=0,dz=0,sway=1,flat=False): s.cr.append((x*16+8+dx-w/2,y*16,z*16+8+dz-w/2,w,h,tex,t,sway))
    def quad(s,o,eu,ev,tex,t=0,uv=(0,0,16,16),glow=0,flags=0,n=None): s.fq.append((np.array(o,float),np.array(eu,float),np.array(ev,float),tex,t,uv,glow,flags,n))
    def lamp(s,x,y,z,col='#ffd9a0',R=7,k=1.0): s.lights.append((x,y,z,col,R,k))
LEAFM=np.zeros(N,bool)
for n,i in ID.items():
    if n.startswith('leaf_'): LEAFM[i]=True
def _origin(p0,p1,d):
    """corner where q=(0,0), for arrays of min/max corners"""
    o=np.where(DV[d]>0,p1,p0); 
    for a in (UV[d],VV[d]): o=np.where(a<0,p1,o)
    return o
def _uv0(o,d,h):
    u=(o*UV[d]).sum(-1)%16; v=(-( (o*VV[d]).sum(-1)+h))%16; return u,v
class Faces:
    def __init__(s): s.a=[]
    def add(s,o,d,w,h,u,v,lay,tn,fl,ps,sky=None,off=.4,nrm=None):
        n=len(o)
        if not n: return
        f=lambda q:np.broadcast_to(np.asarray(q),(n,)).copy(); s.a.append(dict(o=np.asarray(o,np.int32),d=f(d),w=f(w),h=f(h),u=f(u),v=f(v),lay=f(lay),t=f(tn),fl=f(fl),ps=f(ps),off=f(off)))
    def cat(s): return {k:np.concatenate([q[k] for q in s.a]) for k in s.a[0]}
def cubes(I,F):
    b=I.b; P=np.pad(b,1); op=OPAQ[P]; c=OPAQ[b]
    for d in range(6):
        dx,dy,dz=DV[d]; nb=op[1+dx:1+dx+I.W,1+dy:1+dy+I.H,1+dz:1+dz+I.D]; x,y,z=np.nonzero(c&~nb)
        if not len(x): continue
        B=b[x,y,z]; p0=np.stack([x,y,z],1)*16; o=_origin(p0,p0+16,d); lay=LAY[B,d].copy(); fl=FLG[B,d].copy(); r=I.r[x,y,z]
        isl=np.isin(B,list(LOGS))
        if isl.any():
            side=LAY[B,0]; topt=LAY[B,2]; ax=np.where(r==1,0,np.where(r==2,2,1)); fa=[0,0,1,1,2,2][d]; cap=isl&(ax==fa); body=isl&(ax!=fa); lay=np.where(cap,topt,np.where(body,side,lay)); rot=body&(((r==1)&(d in(2,3,4,5)))|((r==2)&(d in (0,1)))); fl=np.where(rot,fl|F_ROT,fl)
        g=GLOW[B]; F.add(o,d,16,16,*_uv0(o,d,16),lay,I.t[x,y,z],fl,np.where(g>0,8+g,0))
def liquids(I,F):
    b=I.b; P=np.pad(b,1); 
    FL=(ID['fall'],ID['paintfall'])
    for name in ('water','greenwater','paint'):
        i=ID[name]; x,y,z=np.nonzero(b==i)
        if not len(x): continue
        up=P[x+1,y+2,z+1]; m=(up!=i)&~OPAQ[up]&~np.isin(up,FL); o=np.stack([x[m]*16,y[m]*16+14,z[m]*16+16],1); F.add(o,2,16,16,0,0,IDX[name],I.t[x[m],y[m],z[m]],F_LIQ,2)
        for d in (0,1,4,5):
            dx,dy,dz=DV[d]; q=P[x+1+dx,y+1,z+1+dz]; m=(q==0); hh=np.where(P[x+1,y+2,z+1]==i,16,14)[m]; p0=np.stack([x[m]*16,y[m]*16,z[m]*16],1); o=_origin(p0,p0+16,d); F.add(o,d,16,hh,*_uv0(o,d,16),IDX[name],0,F_LIQ,2)
    for nm in('fall','paintfall'):
        i=ID[nm]; x,y,z=np.nonzero(b==i)
        if not len(x): continue
        for d in (0,1,4,5):
            dx,dy,dz=DV[d]; q=P[x+1+dx,y+1,z+1+dz]; m=~OPAQ[q]&(q!=i); p0=np.stack([x[m]*16,y[m]*16,z[m]*16],1); 
            p0=p0+np.where(DV[d]!=0,3,0); p1=p0+np.where(DV[d]!=0,10,16); o=_origin(p0,p1,d); F.add(o,d,16,16,*_uv0(o,d,16),IDX[nm],I.t[x[m],y[m],z[m]],F_FALL,2)
def occupancy(I):
    b=I.b; occ=np.where(OPAQ[b],np.uint64(0xffffffffffffffff),np.uint64(0)); op=np.where(OPAQ[b],OPC[b],255).astype(np.uint8); al=ALB[b].copy()
    tl=np.array([srgb2lin(h2(p)) for p in PAL],np.float32); al*=tl[I.t]
    for q in I.bx:
        x0,y0,z0,x1,y1,z1,tex,t,g,sk,oc,_=q
        if not oc: continue
        a0,b0,c0=[int(math.floor((v+2)/4)) for v in(x0,y0,z0)]; a1,b1,c1=[int(math.ceil((v-2)/4)) for v in(x1,y1,z1)]
        for a in range(a0,a1):
            for bb in range(b0,b1):
                for c in range(c0,c1):
                    X,Y,Z=a>>2,bb>>2,c>>2
                    if I.ok(X,Y,Z):
                        if occ[X,Y,Z]==0: al[X,Y,Z]=AVG[tex if isinstance(tex,str) else tex.get('s',tex.get('t'))]*tl[t]
                        occ[X,Y,Z]|=np.uint64(1)<<np.uint64((a&3)*16+(bb&3)*4+(c&3))
    return occ,op,al.astype(np.float32)
def boxes(I,F,occ):
    Q=[[] for _ in range(6)]
    for q in I.bx:
        x0,y0,z0,x1,y1,z1,tex,t,g,sk,oc,ur=q; p0=np.array((x0,y0,z0)); p1=np.array((x1,y1,z1))
        for d in range(6):
            if 'xXyYzZ'[[1,0,3,2,5,4][d]] in sk: continue
            ax=d//2; pl=(p1 if d%2==0 else p0)[ax]
            if pl%4==0:                                           # hidden against something solid?
                hid=True
                for fu in (.12,.5,.88):
                    for fv in (.12,.5,.88):
                        c=[p0[k]+(p1[k]-p0[k])*[fu,fv][0 if k==(ax+1)%3 else 1] for k in range(3)]; c[ax]=pl+(1 if d%2==0 else -1); X,Y,Z=[int(v//16) for v in c]
                        if not I.ok(X,Y,Z) or not (int(occ[X,Y,Z])>>(int(c[0]%16//4)*16+int(c[1]%16//4)*4+int(c[2]%16//4)))&1: hid=False; break
                    if not hid: break
                if hid: continue
            nm=tex if isinstance(tex,str) else tex.get('xXyYzZ'[[1,0,3,2,5,4][d]],tex.get({2:'t',3:'b'}.get(d,'s'),tex.get('s') or tex.get('t'))); dm=p1-p0; w=int(abs((UV[d]*dm).sum())); h=int(abs((VV[d]*dm).sum())); o=_origin(p0,p1,d)
            for a in range(0,w,240):
                for b_ in range(0,h,240): Q[d].append((*(o+UV[d]*a+VV[d]*b_),min(240,w-a),min(240,h-b_),IDX[nm],t,(F_ROT if ur and d in ur else 0) if ur else 0,g))
    for d in range(6):
        if Q[d]: a=np.array(Q[d]); o=a[:,:3]; F.add(o,d,a[:,3],a[:,4],*_uv0(o,d,a[:,4]),a[:,5],a[:,6],a[:,7],np.where(a[:,8]>0,8+a[:,8],np.where(CUT[a[:,5]],1,0)),off=np.where((a[:,3]>=16)&(a[:,4]>=16),.4,.1))
CUT=np.array([(T[n][...,3]==0).any() for n in NAMES])
def crosses(I,F):
    if not I.cr: return
    for k,(dx,dz,ox) in enumerate(((1,1,0),(-1,1,1))):
        o=np.array([(round(c[0]+(c[3] if ox else 0)),round(c[1]),round(c[2])) for c in I.cr]); w=np.array([c[3] for c in I.cr]); h=np.array([c[4] for c in I.cr]); lay=np.array([IDX[c[5]] for c in I.cr]); t=np.array([c[6] for c in I.cr]); sw=np.array([c[7] for c in I.cr])
        F.add(o,6+k,w,h,0,0,lay,t,np.where(sw>0,F_SWAY,0)|np.where(sw==2,F_LEAF,0),1)
def fluff(I,p=.8,grow=22):
    """little sprays of leaves standing off every outer leaf block, so crowns read soft"""
    b=I.b; P=np.pad(b,1); x,y,z=np.nonzero(LEAFM[b]); ex=np.zeros(len(x),int)
    for d in range(6): dx,dy,dz=DV[d]; ex+=~OPAQ[P[x+1+dx,y+1+dy,z+1+dz]]
    r=I.rg.random(len(x)); m=(ex>0)&(r<p); 
    for X,Y,Z in zip(x[m],y[m],z[m]):
        n=REG[b[X,Y,Z]]['name'][5:]; g=grow+int(I.rg.integers(-2,4)); I.cr.append((X*16+8-g/2,Y*16+8-g/2,Z*16+8-g/2,g,g,'leaf_'+n,int(I.t[X,Y,Z]),2))
def corners(f):
    o=f['o'].astype(np.float32)/16; d=f['d']; w=f['w']/16; h=f['h']/16; ax=d<6; U=np.zeros((len(d),3),np.float32); V=np.zeros_like(U); Nn=np.zeros_like(U)
    U[ax]=UV[d[ax]]; V[ax]=VV[d[ax]]; Nn[ax]=DV[d[ax]]; U[d==6]=(1,0,1); U[d==7]=(-1,0,1); V[~ax]=(0,1,0); Nn[~ax]=(0,1,0)
    c=np.stack([o+U*(w*a)[:,None]+V*(h*b)[:,None] for b in(0,1) for a in(0,1)],1); 
    if (~ax).any(): m=~ax; mid=(c[m][:,0]+c[m][:,1])/2; c[m]=c[m]*.0+np.stack([mid+np.array((0,.12+k*.5,0)) for k in(0,0,1,1)],1)
    return c,np.repeat(Nn[:,None],4,1)
def bake(I,pts,nrm,off,sun,suncol,sky,rays,occ,op,al):
    key=np.concatenate([np.round(pts*32),np.round(nrm*64),np.round(off*50)[:,None]],1).astype(np.int32); u,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); P=pts[ix].astype(np.float32).copy(); Nn=nrm[ix].astype(np.float32).copy(); O=off[ix].astype(np.float32).copy(); out=np.zeros((len(ix),7),np.float32)
    em=[]; x,y,z=np.nonzero(GLOW[I.b]>=3)
    if len(x):                                                     # cluster big glowing areas
        P0=np.pad(I.b,1); ex=np.zeros(len(x),bool)
        for d in range(6): dx,dy,dz=DV[d]; ex|=~OPAQ[P0[x+1+dx,y+1+dy,z+1+dz]]
        x,y,z=x[ex],y[ex],z[ex]; cl=3 if len(x)>400 else 2 if len(x)>150 else 1; k=(x//cl)*1000003+(y//cl)*1009+(z//cl); 
        for q in np.unique(k): m=k==q; n=m.sum(); c,R=REG[I.b[x[m][0],y[m][0],z[m][0]]]['light']; col=srgb2lin(h2(c))*min(3.2,n**.5)*1.1; em.append((x[m].mean()+.5,y[m].mean()+.5,z[m].mean()+.5,*col,R))
    for (lx,ly,lz,c,R,k) in I.lights: em.append((lx,ly,lz,*(srgb2lin(h2(c))*k),R))
    em=np.array(em,np.float32).reshape(-1,7); s=np.array(sun,np.float32); s/=np.linalg.norm(s); p=lambda a:a.ctypes.data_as(ctypes.c_void_p); sc=np.array(suncol,np.float32); kc=np.array(sky,np.float32)
    LIB.bake(I.W,I.H,I.D,p(occ),p(op),p(al),p(s),p(sc),p(kc),len(em),p(em),len(P),p(P),p(Nn),p(O),rays,p(out)); return out[inv]
Q6=lambda a,mx:np.clip(np.round(np.sqrt(np.clip(a/mx,0,1))*63),0,63).astype(np.uint8)
def chroma(c):                                                     # n,4,3 -> 565 of the average hue
    m=c.mean(1); k=m.max(1,keepdims=True); m=np.where(k>1e-4,m/np.maximum(k,1e-4),1); return (np.round(m[:,0]*31).astype(np.uint16)<<11)|(np.round(m[:,1]*63).astype(np.uint16)<<5)|np.round(m[:,2]*31).astype(np.uint16)
def encode(L): sk=Q6(L[...,0],1.05); b=L[...,1:4]; g=L[...,4:7]; return sk,Q6(b.max(-1),1.6),Q6(g.max(-1),4.0),chroma(b),chroma(g)
def pl(a):                                                        # delta + byte planes
    a=np.asarray(a); d=np.diff(a.astype(np.int64),prepend=0)
    if a.dtype in(np.uint8,): return (d&255).astype(np.uint8).tobytes()
    d=(d&0xffff).astype(np.uint16); return (d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes()
def mesh(I,sun=(-.55,.62,.56),suncol=(2.3,2.0,1.65),sky=(.62,.74,.95),rays=96,cull=None,merge=True):
    F=Faces(); occ,op,al=occupancy(I); cubes(I,F); liquids(I,F); boxes(I,F,occ); crosses(I,F); f=F.cat()
    if cull is not None: k=cull(f); f={a:b[k] for a,b in f.items()}
    c,n=corners(f); L=bake(I,c.reshape(-1,3),n.reshape(-1,3),np.repeat(f['off'],4),sun,suncol,sky,rays,occ,op,al).reshape(-1,4,7); cr=f['d']>=6; L[cr,:2,0]*=.78; L[cr,:2,1:4]*=.78; L[cr,2:]*=1.06
    sk,bn,gl,cb,cg=encode(L); f['sk'],f['bn'],f['gl']=sk,bn,gl; f['cb'],f['cg']=cb,cg
    if merge: f=runs(f)
    fq=None
    if I.fq:
        o=np.array([q[0] for q in I.fq],np.float32); eu=np.array([q[1] for q in I.fq],np.float32); ev=np.array([q[2] for q in I.fq],np.float32); nn=np.array([q[8] if q[8] is not None else np.cross(q[1],q[2]) for q in I.fq],np.float32); nn/=np.maximum(1e-6,np.linalg.norm(nn,axis=1,keepdims=True)); C=np.stack([o,o+eu,o+ev,o+eu+ev],1); LL=bake(I,C.reshape(-1,3),np.repeat(nn[:,None],4,1).reshape(-1,3),np.full(len(C)*4,.06),sun,suncol,sky,max(48,rays//2),occ,op,al).reshape(-1,4,7); s2,b2,g2,c2,d2=encode(LL)
        fq=dict(o=o,eu=eu,ev=ev,lay=np.array([IDX[q[3]] for q in I.fq]),t=np.array([q[4] for q in I.fq]),uv=np.array([q[5] for q in I.fq]),gw=np.array([q[6] for q in I.fq]),fl=np.array([q[7] for q in I.fq]),sk=s2,bn=b2,gl=g2,cb=c2,cg=d2)
    return f,fq
def runs(f):
    """join neighbouring faces along U when they are identical and evenly lit"""
    n=len(f['d']); flat=np.ones(n,bool)
    for k in('sk','bn','gl'): flat&=(f[k]==f[k][:,:1]).all(1)
    flat&=(f['d']<6)&(f['w']==16)&(f['h']==16); i=np.nonzero(flat)[0]
    if not len(i): return f
    d=f['d'][i]; o=f['o'][i]; U=UV[d]; a=np.abs(U).argmax(1); al=o[np.arange(len(i)),a]*U[np.arange(len(i)),a]; oth=np.stack([np.where(a==0,o[:,1],o[:,0]),np.where(a==2,o[:,1],o[:,2])],1)
    key=np.stack([d,oth[:,0],oth[:,1],f['lay'][i],f['t'][i],f['fl'][i],f['ps'][i],f['sk'][i,0],f['bn'][i,0],f['gl'][i,0],f['cb'][i],f['cg'][i]],1); od=np.lexsort((al,)+tuple(key.T[::-1])); K=key[od]; A=al[od]; new=np.ones(len(od),bool); new[1:]=(K[1:]!=K[:-1]).any(1)|(A[1:]!=A[:-1]+16); g=np.cumsum(new)-1; st=np.nonzero(new)[0]; pos=np.arange(len(od))-st[g]; new|=(pos%15==0); g=np.cumsum(new)-1; cnt=np.bincount(g); keep=np.ones(n,bool); keep[i[od[~new]]]=False; f['w']=f['w'].copy(); f['w'][i[od[new]]]=16*cnt; return {k:v[keep] for k,v in f.items()}
FK=('o','d','w','h','u','v','lay','t','fl','ps','sk','bn','gl','cb','cg')
def pack(name,parts,extra=None,ch=32):
    """parts: [(objname, pivot, faces, freequads)]. first is the still scene."""
    objs=[]; A=[];Q=[]; nf=nq=0
    for nm,piv,f,fq in parts:
        f=dict(f); cx=f['o'][:,0]//(16*ch); cz=f['o'][:,2]//(16*ch); ps=np.where(f['ps']>=8,0,f['ps']); cid=cx*64+cz if nm=='still' else cx*0; o=np.lexsort((f['o'][:,0],f['o'][:,2],f['o'][:,1],f['d'],cid,ps)); f={k:v[o] for k,v in f.items()}; ps=ps[o]; cid=cid[o]; ob=dict(n=nm,p=[round(float(v),3) for v in piv],r=[],q=[nq,0])
        k=ps.astype(np.int64)*100000000+cid.astype(np.int64)*10+f['d']; st=np.nonzero(np.diff(k,prepend=-1))[0]; en=np.append(st[1:],len(k)); C=np.maximum(f['w'],f['h'])
        for a,b in zip(st,en): q=f['o'][a:b]/16; e=C[a:b].max()/16; ob['r'].append([int(ps[a]),int(f['d'][a]),nf+int(a),int(b-a)]+[int(math.floor(v)) for v in q.min(0)-e]+[int(math.ceil(v)) for v in q.max(0)+e])
        nf+=len(k); A.append(f)
        if fq is not None: Q.append(fq); ob['q']=[nq,len(fq['lay'])]; nq+=len(fq['lay'])
        objs.append(ob)
    f={k:np.concatenate([a[k] for a in A]) for k in FK}; bd=b''; u8=lambda a:np.asarray(a).astype(np.uint8); i16=lambda a:np.asarray(a).astype(np.int16)
    for i in range(3): bd+=pl(i16(f['o'][:,i]))
    for k in('w','h','u','v','lay','t','fl'): bd+=pl(u8(f[k]))
    bd+=pl(u8(np.where(f['ps']>=8,f['ps']-8,0)))
    for k in('sk','bn','gl'):
        for i in range(4): bd+=pl(u8(f[k][:,i]))
    for k in('cb','cg'): bd+=pl(np.asarray(f[k]).astype(np.uint16).astype(np.int16))
    if nq:
        q={k:np.concatenate([a[k] for a in Q]) for k in Q[0]}
        for k,sc in(('o',128),('eu',1024),('ev',1024)):
            for i in range(3): bd+=pl(i16(np.round(q[k][:,i]*sc)))
        for k in('lay','t','fl','gw'): bd+=pl(u8(q[k]))
        for i in range(4): bd+=pl(u8(q['uv'][:,i]))
        for k in('sk','bn','gl'):
            for i in range(4): bd+=pl(u8(q[k][:,i]))
        for k in('cb','cg'): bd+=pl(np.asarray(q[k]).astype(np.uint16).astype(np.int16))
    hd=json.dumps(dict(nf=nf,nq=nq,objs=objs,**(extra or {})),separators=(',',':')).encode(); hd+=b' '*((-len(hd))%4); raw=len(hd).to_bytes(4,'little')+hd+bd; z=gzip.compress(raw,9,mtime=0); open(OUT+name+'.bin','wb').write(z); print(f'{name}: {nf} faces, {nq} quads, raw {len(raw)//1024}K, gz {len(z)//1024}K'); return nf
def packtex():
    a=np.stack([T[n] for n in NAMES]); PAL[:]=json.load(open(PALF)) if os.path.exists(PALF) else PAL; hd=json.dumps(dict(n=len(NAMES),names={n:i for i,n in enumerate(NAMES)},pal=PAL),separators=(',',':')).encode(); hd+=b' '*((-len(hd))%4); z=gzip.compress(len(hd).to_bytes(4,'little')+hd+a.tobytes(),9,mtime=0); open(OUT+'blocks.bin','wb').write(z); print('blocks',len(z)//1024,'K, palette',len(PAL))
# ---- sixteenth-scale models: trains, creatures, signs ----
class Micro:
    def __init__(s,W,H,D,name='m'): s.W,s.H,s.D=W,H,D; s.c=np.zeros((W,H,D),np.int16); s.name=name; s.gl={}; s.tx={}
    def _i(s,c): return tint(c)+1
    def box(s,x0,y0,z0,x1,y1,z1,c): C=lambda v,m:int(min(m,max(0,round(v)))); s.c[C(x0,s.W):C(x1,s.W),C(y0,s.H):C(y1,s.H),C(z0,s.D):C(z1,s.D)]=0 if c is None else s._i(c)
    def cyl(s,ax,a,b,r,l0,l1,c,r2=None,inner=0):
        """disc on the other two axes at (a,b)"""
        G=np.indices((s.W,s.H,s.D)).astype(float)+.5; o=[i for i in range(3) if i!=ax]; L=G[ax]; t=np.clip((L-l0)/max(1e-6,l1-l0),0,1); rr=r if r2 is None else r+(r2-r)*t; q=(G[o[0]]-a)**2+(G[o[1]]-b)**2; m=(q<=rr**2)&(L>=l0)&(L<=l1)&(q>=inner**2); s.c[m]=0 if c is None else s._i(c)
    def ball(s,x,y,z,r,c,sy=1): G=np.indices((s.W,s.H,s.D)).astype(float)+.5; s.c[((G[0]-x)**2+((G[1]-y)/sy)**2+(G[2]-z)**2)<=r*r]=0 if c is None else s._i(c)
    def sup(s,x,y,z,rx,ry,rz,c,p=3.2,only=None,cut=None):
        G=np.indices((s.W,s.H,s.D)).astype(float)+.5; m=(np.abs((G[0]-x)/rx)**p+np.abs((G[1]-y)/ry)**p+np.abs((G[2]-z)/rz)**p)<=1
        if cut is not None: m&=cut(*G)
        if only is not None: m&=(s.c==tint(only)+1) if isinstance(only,str) else (s.c>0) if only else (s.c==0)
        s.c[m]=0 if c is None else s._i(c)
    def paint(s,f,c,frm=None):
        G=np.indices((s.W,s.H,s.D)).astype(float)+.5; m=(s.c>0)&f(*G)
        if frm is not None: m&=(s.c==tint(frm)+1)
        s.c[m]=s._i(c)
    def speckle(s,frm,cols,p=.25,seed=0,cell=1):
        r=rng((s.name,seed)); g=r.random((s.W//cell+1,s.H//cell+1,s.D//cell+1)); k=r.integers(0,len(cols),g.shape); up=lambda a:np.repeat(np.repeat(np.repeat(a,cell,0),cell,1),cell,2)[:s.W,:s.H,:s.D]; g=up(g);k=up(k); f=s.c==tint(frm)+1
        for i,c in enumerate(cols): s.c[f&(g<p)&(k==i)]=s._i(c)
    def glow(s,c,k=3,light=None): s.gl[tint(c)+1]=(k,light)
    def tex(s,c,t): s.tx[tint(c)+1]=t
    def mirror(s,ax=2): s.c=np.maximum(s.c,np.flip(s.c,ax))
    def faces(s,sun=(-.5,.65,.55),rays=64,origin=(0,0,0),mx=8,ground=.0):
        """greedy rectangles per colour, then baked at sixteenth scale. origin in sixteenths"""
        F=Faces(); c=s.c; P=np.pad(c,1); dims=(s.W,s.H,s.D)
        for d in range(6):
            dx,dy,dz=DV[d]; nb=P[1+dx:1+dx+s.W,1+dy:1+dy+s.H,1+dz:1+dz+s.D]; vis=np.where((c>0)&(nb==0),c,0); ax=d//2; ua=int(np.abs(UV[d]).argmax()); va=int(np.abs(VV[d]).argmax()); rec=[]
            for k in range(dims[ax]):
                sl=np.take(vis,k,axis=ax); M=sl if ua<va else sl.T      # rows = u axis
                if not M.any(): continue
                M=M.copy(); nu,nv=M.shape
                for v in range(nv):
                    u=0
                    while u<nu:
                        q=M[u,v]
                        if not q: u+=1; continue
                        w=1
                        while u+w<nu and w<mx and M[u+w,v]==q: w+=1
                        h=1
                        while v+h<nv and h<mx and (M[u:u+w,v+h]==q).all(): h+=1
                        M[u:u+w,v:v+h]=0; lo=[0,0,0]; lo[ax]=k; lo[ua]=u; lo[va]=v; hi=list(lo); hi[ax]=k+1; hi[ua]=u+w; hi[va]=v+h; rec.append((*lo,*hi,w,h,int(q))); u+=w
            if rec: a=np.array(rec); o=_origin(a[:,:3],a[:,3:6],d); F.add(o,d,a[:,6],a[:,7],*_uv0(o,d,a[:,7]),[IDX[s.tx.get(int(q),'grain')] for q in a[:,8]],a[:,8]-1,0,[8+s.gl[int(q)][0] if int(q) in s.gl else 0 for q in a[:,8]],off=.4)
        f=F.cat(); ot=np.where(c>0,np.uint64(0xffffffffffffffff),np.uint64(0)); I=Isl(1,1,1); I.W,I.H,I.D=s.W,s.H,s.D; I.b=np.zeros((s.W,s.H,s.D),np.uint16); I.lights=[]
        al=np.zeros((*dims,3),np.float32); pl_=np.array([srgb2lin(h2(p)) for p in PAL],np.float32); al[c>0]=pl_[c[c>0]-1]; g=dict(f); g['o']=f['o']*16; g['w']=f['w']*16; g['h']=f['h']*16; C,Nn=corners(g); L=bake(I,C.reshape(-1,3),Nn.reshape(-1,3),np.repeat(f['off'],4),sun,(2.3,2.0,1.65),(.62,.74,.95),rays,ot,np.full(dims,255,np.uint8),al).reshape(-1,4,7); f['sk'],f['bn'],f['gl'],f['cb'],f['cg']=encode(L); f['o']=f['o']+np.round(np.array(origin)).astype(int); return f
def merge_faces(fs): return {k:np.concatenate([f[k] for f in fs]) for k in FK}
def shift(f,dx,dy,dz): g=dict(f); g['o']=f['o']+np.array([round(dx*16),round(dy*16),round(dz*16)]); return g
