"""One line through ten islands. World layout, the track, viaducts."""
from kit import *
NAMES_=['hero','science','maths','writing','art','coding','quiz','ideas','speaking','utsav']
PITCH=165
#        W    D   T(track z) G   world rail y, world z
SPEC=dict(hero=(104,88,60.5,32,33.32,0),science=(100,92,66.5,32,45.32,-22),maths=(104,96,70.5,34,37.32,6),writing=(100,92,66.5,32,31.32,-18),art=(104,96,70.5,32,38.32,10),coding=(100,88,62.5,30,30.32,-14),quiz=(100,92,66.5,32,24.32,8),ideas=(104,92,66.5,30,30.32,-18),speaking=(104,96,68.5,32,22.32,2),utsav=(120,100,72.5,32,16.32,-12))
AT={}; CTR={}
for k,n in enumerate(NAMES_):
    W,D,Tz,G,ry,wz=SPEC[n]; cx=52+PITCH*k; AT[n]=(cx-W//2,int(round(ry-(G+1.32))),int(round(wz+60.5-Tz))); CTR[n]=(cx,ry,AT[n][2]+Tz)
def _path():
    K=[(-120,CTR['hero'][1]-16,CTR['hero'][2]-26,1),(-60,CTR['hero'][1]-7,CTR['hero'][2]-9,1)]; P=[]
    seg=[]
    for n in NAMES_: x,y,z=CTR[n]; seg.append(((x-30,y,z),(x+30,y,z)))
    def her(a,b,ta,tb,m):
        t=np.linspace(0,1,m)[:,None]; a,b,ta,tb=[np.array(q,float) for q in(a,b,ta,tb)]; return (2*t**3-3*t**2+1)*a+(t**3-2*t**2+t)*ta+(-2*t**3+3*t**2)*b+(t**3-t**2)*tb
    a=(-130,CTR['hero'][1]-15,CTR['hero'][2]-20); P.append(her(a,seg[0][0],(110,10,14),(150,0,0),400))
    for i,(s,e) in enumerate(seg):
        P.append(her(s,e,(60,0,0),(60,0,0),200)[1:])
        if i+1<len(seg): n=seg[i+1][0]; L=n[0]-e[0]; P.append(her(e,n,(L*1.12,0,0),(L*1.12,0,0),500)[1:])
    x,y,z=seg[-1][1]; P.append(her((x,y,z),(x+70,y-10,z+18),(80,0,0),(60,-10,20),200)[1:]); P=np.concatenate(P); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; s=np.arange(0,d[-1],.5); return np.stack([np.interp(s,d,P[:,i]) for i in range(3)],1)
PATH=_path()
def near(x): return int(np.argmin(np.abs(PATH[:,0]-x)))
STOP={n:near(CTR[n][0])*.5 for n in NAMES_}
def local(n,pad=3): W=SPEC[n][0]; q=PATH-np.array(AT[n]); return q[(q[:,0]>-pad)&(q[:,0]<W+pad)]
def rails(I,P,x0=None,x1=None,light=True):
    """two rails and their sleepers as real little beams along the line"""
    P=P[::2]; n=len(P)
    for i in range(n-1):
        a,b=P[i],P[i+1]
        if x0 is not None and (a[0]<x0 or a[0]>=x1): continue
        f=b-a; s=np.cross(f/np.linalg.norm(f),(0,1,0)); s/=np.linalg.norm(s); up=np.cross(s,f/np.linalg.norm(f))
        for sg in(-1,1):
            c=a+s*sg*1.36; w=.11; h=.24
            I.quad(c-s*w,f,s*2*w if False else -s*-2*w,'palegrey',tint('#eef3f8'),(0,2,16,2),0,0,up); I.quad(c+s*w-up*h,f,up*h,'palegrey',tint('#b98a72'),(0,6,16,3),0,0,s); I.quad(c-s*w-up*h,f,up*h,'palegrey',tint('#b98a72'),(0,6,16,3),0,0,-s)
        m=a-up*.24; L=1.95; ww=f/np.linalg.norm(f)*.42; hh=up*.17; o=m-s*L; W2=s*2*L; t=tint('#e7c7b0')
        I.quad(o+ww,W2,-ww,'plank_teak',t,(0,0,32,6),0,0,up); I.quad(o-hh,W2,hh,'plank_teak',t,(0,8,32,3),0,0,-f); I.quad(o+ww-hh,W2,hh,'plank_teak',t,(0,8,32,3),0,0,f)
        for e,sg in((o,-1),(o+W2,1)): I.quad(e-hh,ww,hh,'logtop_oak',0,(5,5,6,3),0,0,s*sg)
def lay(I,n,x0=None,x1=None,clear=7):
    P=local(n); inside=[(p[0],p[2],p[1]) for p in P if 0<=p[0]<I.W and I.hm[int(p[0]),int(np.clip(p[2],0,I.D-1))]>=0]; track_ground(I,inside,I.gnd,half=2.4,clear=clear); 
    xs=[p[0] for p in inside]; I.meta['xr']=(min(xs),max(xs)); rails(I,P,min(xs) if x0 is None else x0,max(xs) if x1 is None else x1); return inside
def halt(I,x,y,z,L,name,key,side=1):
    """a small country platform: x..x+L, its front edge at z"""
    I.fill(x,y,int(z)-3,x+L,y+1,int(z),'pave'); I.box(x,y+1,z-.9,x+L,y+1.06,z-.6,'yellow'); I.box(x,y+.8,z,x+L,y+1,z+.12,'white'); board(I,x+L/2,y+1,z-3.0,name,key,6.4,2.9,1.2); lamppost(I,x+.4,y+1,z-1.7,3); lamppost(I,x+L-1.4,y+1,z-1.7,3); bench(I,x+1.6,y+1,z-2.6); bench(I,x+L-3.8,y+1,z-2.6); I.noflora[max(0,x-1):x+L+1,int(z)-4:int(z)+1]=True
def viaduct(name,s0,s1,stone='stonebrick',trim='whitebrick',depth=52,span=14):
    """arches that follow the curve of the line, from arclength s0 to s1"""
    q=PATH[int(s0*2):int(s1*2)+1]; lo=np.floor(q.min(0)).astype(int)-6; hi=np.ceil(q.max(0)).astype(int)+6; lo[1]=int(q[:,1].min())-depth; at=lo; I=Isl(int(hi[0]-lo[0]),int(hi[1]-lo[1]+4),int(hi[2]-lo[2]),name); L=q-lo; n=len(L); I.hm=np.full((I.W,I.D),-1); I.gnd=0; best={}
    m=max(1,round((s1-s0)/span)); sp=(s1-s0)/m
    for i,p in enumerate(L):
        for X in range(int(p[0])-5,int(p[0])+6):
            for Z in range(int(p[2])-5,int(p[2])+6):
                if 0<=X<I.W and 0<=Z<I.D:
                    d=math.hypot(X+.5-p[0],Z+.5-p[2])
                    if d<3.5 and ((X,Z) not in best or d<best[(X,Z)][0]): best[(X,Z)]=(d,i*.5,p[1],i)
    for (X,Z),(d,s,h,i) in best.items():
        b=h-.32; fy=int(math.floor(b)); u=(s%sp)-sp/2; r=sp/2-1.5; a=abs(u)
        if d<=3.0:
            I.b[X,fy-1,Z]=ID[trim]; y=fy-2
            low=fy-3-(r-math.sqrt(max(0,r*r-a*a)))*1.0 if a<r else 0
            pier=a>=r
            for Y in range(int(max(0,round(low))),fy-1): I.b[X,Y,Z]=ID[stone]
            if pier and d<=2.7: I.b[X,:fy-1,Z]=ID[stone]
            I.box(X,fy,Z,X+1,fy+max(1,round((b-fy)*16))/16,Z+1,'ballast',skip='y')
        if 2.4<d<=3.3: I.box(X+.1,fy,Z+.1,X+.9,fy+.95,Z+.9,trim); I.box(X,fy+.9,Z,X+1,fy+1.12,Z+1,stone)
    PI=L; rails(I,PI); 
    for k in range(m+1):                                          # lamps on every pier
        i=min(n-1,int(k*sp*2)); p=L[i]; t=L[min(n-1,i+1)]-L[max(0,i-1)]; t/=np.linalg.norm(t); s=np.cross(t,(0,1,0)); 
        if 0<k<m and k%2==1: 
            for sg in(1,): c=p+s*sg*3.0; lamppost(I,c[0]-.5,p[1]+.6,c[2]-.5,2.6,s=.9)
    f,fq=mesh(I,sun=(-.5,.55,.62),suncol=(2.0,1.8,1.55),sky=(.70,.80,.98),rays=48); return name,[int(v) for v in at],f,fq
if __name__=='__main__':
    ex=dict(at=AT,stop=STOP,ctr=CTR,path=np.round(PATH[::2]*32).astype(int).T.tolist()); hd=json.dumps(dict(nf=0,nq=0,objs=[],**ex),separators=(',',':')).encode(); hd+=b' '*((-len(hd))%4); z=gzip.compress(len(hd).to_bytes(4,'little')+hd,9,mtime=0); open(OUT+'ride.bin','wb').write(z); print('path',len(PATH)*.5,'blocks',len(z)//1024,'K',STOP)
