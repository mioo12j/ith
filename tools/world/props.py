"""Big things that move: sculpted small, then scaled up in the world."""
from ride import *
from cast import part
FJ=json.load(open(HERE+'/font.json'))
NV,NV2,GD,GD2,CR,PK,PK2,PK3,TL,TL2,WH,INK='#153f7c','#2a63b4','#f0b636','#d18f1c','#fff3e0','#f8b9cf','#f093b4','#ffd9e6','#1f8f86','#35b5a7','#ffffff','#28324a'
class Set:
    """moving parts of an island and where they stand"""
    def __init__(s): s.parts=[]; s.put={}
    def add(s,name,m,pos=(0,0,0),k=4,yaw=0,origin=None,mx=14,rays=40):
        o=origin if origin is not None else (-m.W/2,0,-m.D/2); s.parts.append((name,(0,0,0),m.faces(sun=(-.45,.6,.66),origin=o,rays=rays,mx=mx),None)); s.put[name]=[round(float(v),3) for v in (*pos,k,yaw)]; return s
def mtext(m,st,x,y,z0,z1,c,k=1,align='l'):
    w=(sum(len(FJ[q][0])+1 for q in st)-1)*k; x-=w/2 if align=='c' else 0
    for q in st:
        g=FJ[q]
        for r,row in enumerate(g):
            for i,h in enumerate(row):
                if h=='#': m.box(x+i*k,y+(9-r)*k,z0,x+(i+1)*k,y+(10-r)*k,z1,c)
        x+=(len(g[0])+1)*k
def line(m,a,b,r,c):
    a=np.array(a,float); b=np.array(b,float); n=int(np.linalg.norm(b-a)*1.5)+1
    for i in range(n+1): p=a+(b-a)*i/n; m.box(*(p-r),*(p+r),c)
def ring(m,ax,a,b,r,w,l0,l1,c): m.cyl(ax,a,b,r,l0,l1,c,inner=r-w)
# ---- science ----
def dome():
    R=19; m=Micro(2*R+2,R+12,2*R+22,'dome'); c=R+1; cz=R+1
    G=np.indices((m.W,m.H,m.D)).astype(float)+.5; q=np.sqrt((G[0]-c)**2+(G[1]-2)**2+(G[2]-cz)**2); sh=(q<=R)&(q>R-2.2)&(G[1]>=0); m.c[sh]=m._i('#f4f1f6')
    for a in np.arange(0,math.pi,math.pi/8): s=np.abs((G[0]-c)*math.sin(a)-(G[2]-cz)*math.cos(a))<.8; m.c[sh&s]=m._i('#dcd9e8')
    slit=(np.abs(G[0]-c)<4)&(G[2]>cz-6)&(G[1]>5); m.c[sh&slit]=0; edge=(np.abs(G[0]-c)>=4)&(np.abs(G[0]-c)<5.4)&(G[2]>cz-6)&(G[1]>4)&(q<=R+.8)&(q>R-2.2); m.c[edge]=m._i(GD)
    m.cyl(1,c,cz,R+.6,0,2.4,GD,inner=R-3); m.cyl(1,c,cz,R-3,0,1,'#2a3350')
    d=np.array((0,math.sin(.72),math.cos(.72))); p0=np.array((c,4.,cz-4.)); 
    L=(G[1]-p0[1])*d[1]+(G[2]-p0[2])*d[2]; rr=np.sqrt((G[0]-c)**2+((G[1]-p0[1])-L*d[1])**2+((G[2]-p0[2])-L*d[2])**2)
    for l0,l1,r,col in((0,34,2.9,'#ffffff'),(6,8,3.5,GD),(20,22,3.5,GD),(30,36,3.9,NV),(35,37,3.2,'#8fd8ff')): m.c[(L>=l0)&(L<=l1)&(rr<=r)&((L<35)|(rr<3.2))]=m._i(col)
    m.glow('#8fd8ff',2); return m
def armilla(r,col,tilt=0): m=Micro(2*r+2,3,2*r+2,'arm%d'%r); m.cyl(1,r+1,r+1,r,0,3,col,inner=r-2.2); return m
def planet(r,c1,c2,seed=1): m=Micro(2*r+2,2*r+2,2*r+2,'pl%d%d'%(r,seed)); m.ball(r+1,r+1,r+1,r,c1); m.speckle(c1,[c2,mix(c1,c2,.5)],.45,seed,2); return m
def saturn(r=7): m=Micro(4*r+2,2*r+2,4*r+2,'sat'); m.ball(2*r+1,r+1,2*r+1,r,'#f7c79a'); m.speckle('#f7c79a',['#f2ad7c','#ffe1bf'],.5,2,2); m.cyl(1,2*r+1,2*r+1,2*r,r,r+1.6,PK2,inner=1.45*r); return m
def dish():
    m=Micro(26,26,14,'dish'); G=np.indices((26,26,14)).astype(float)+.5; r=np.hypot(G[0]-13,G[1]-13); z=2+r*r*.045; m.c[(r<=12.4)&(G[2]>=z)&(G[2]<z+1.7)]=m._i('#f6f3f8'); m.c[(r>11.2)&(r<=12.4)&(G[2]>=z)&(G[2]<z+1.7)]=m._i(PK2); m.box(12.4,12.4,2,13.6,13.6,13,INK); m.box(11.6,11.6,11.4,14.4,14.4,14,GD); return m
# ---- maths ----
def solid_cube(): 
    m=Micro(20,20,20,'scube')
    for a in(0,17):
        for b in(0,17): m.box(a,b,0,a+3,b+3,20,NV); m.box(a,0,b,a+3,20,b+3,NV); m.box(0,a,b,20,a+3,b+3,NV)
    m.ball(10,10,10,5,GD); return m
def solid_pyr():
    m=Micro(26,18,26,'spyr')
    for k in range(9): m.box(k*1.45,k*2,k*1.45,26-k*1.45,k*2+2,26-k*1.45,[PK2,PK,PK3][k%3])
    return m
def solid_oct():
    m=Micro(22,24,22,'soct'); G=np.indices((22,24,22)).astype(float)+.5; d=np.abs(G[0]-11)+np.abs(G[1]-12)*.92+np.abs(G[2]-11); m.c[d<=11]=m._i(TL2); m.speckle(TL2,['#57cdbf',TL],.4,1,2); return m
def solid_torus(): 
    m=Micro(28,28,8,'stor'); G=np.indices((28,28,8)).astype(float)+.5; r=np.hypot(G[0]-14,G[1]-14); m.c[(r-10)**2+(G[2]-4)**2<=12.5]=m._i(GD); m.speckle(GD,['#ffd05a',GD2],.4,1,2); return m
def sym(ch,c,k=2,d=6): g=FJ[ch] if isinstance(ch,str) else ch; w=len(g[0])*k; m=Micro(w,len(g)*k,d,'sym%d'%(ord(ch) if isinstance(ch,str) else len(ch[0]))); [m.box(i*k,(len(g)-1-r)*k,0,(i+1)*k,(len(g)-r)*k,d,c) for r,row in enumerate(g) for i,h in enumerate(row) if h=='#']; return m
PI=['#########','#########','..##.##..','..##.##..','..##.##..','..##.##..','..##.##..','.###.###.','.##...##.']
SIG=['#######','#######','##...##','.##....','..##...','..##...','.##....','##...##','#######','#######']
INF=['.###...###.','##.##.##.##','##..###..##','##..###..##','##.##.##.##','.###...###.']
# ---- writing ----
def book():
    W,D=132,88; m=Micro(W,20,D,'book'); m.box(0,0,0,W,2,D,NV); 
    for x in(0,W-10):
        for z in(0,D-10): m.box(x,0,z,x+10,2.6,z+10,GD)
    G=np.indices((W,20,D)).astype(float)+.5; x=np.abs(G[0]-W/2)/(W/2-5); h=3+7.5*np.sin(np.clip(x,0,1)*math.pi)**.62*(1-x*.35)+np.clip(.12-x,0,1)*-16; pg=(x<=1)&(G[2]>4)&(G[2]<D-4)&(G[1]>=2)&(G[1]<np.maximum(3.2,h)); m.c[pg]=m._i('#fff8ea'); edge=pg&((G[2]<5)|(G[2]>D-5)|(x>.985)); m.c[edge&((G[1].astype(int)%2)==0)]=m._i('#e6d6b8')
    top=np.zeros((W,D),int)
    for a in range(W):
        for z in range(D): k=np.nonzero(m.c[a,:,z])[0]; top[a,z]=k[-1] if len(k) else -1
    def ink(a,z,c):
        a,z=int(a),int(z)
        if 0<=a<W and 0<=z<D and top[a,z]>2: m.c[a,top[a,z],z]=m._i(c)
    def say(s,x0,z0,c,k=1):
        X=x0
        for q in s:
            g=FJ[q]
            for r,row in enumerate(g):
                for i,hh in enumerate(row):
                    if hh=='#':
                        for u in range(k):
                            for v in range(k): ink(X+i*k+u,z0+r*k+v,c)
            X+=(len(g[0])+1)*k
    say('Imagine',74,13,NV); say('a world',74,26,NV); say('where',74,39,NV); say('you',74,52,NV); say('did.',99,52,PK2)
    r=rng('lines')
    # left page: a cherry tree in ink and blossom
    for a in range(12,56):
        for z in range(12,72):
            dx,dz=a-33,z-30
            if (dx/17)**2+(dz/13)**2<1+.25*math.sin(a*1.3)*math.cos(z*.9): ink(a,z,[PK,PK2,PK3,'#ffffff'][int(r.integers(0,4))])
    for z in range(38,64): [ink(33+int(math.sin(z*.2)*1.6)+i,z,'#7a4a50') for i in range(-1-(z>58),3+(z>58))]
    for a in range(12,57): 
        for z in range(63,70): ink(a,z,['#8fcf86','#a8dc9a','#7ec07a'][int(r.integers(0,3))])
    m.box(W/2-2,2,D-6,W/2+3,3.6,D,PK2); return m
def leafpage():
    m=Micro(60,2,78,'leafp'); m.box(0,0,0,60,1,78,'#fffaf0'); r=rng('pg')
    for z in range(8,70,6): m.box(7,0,z,7+r.uniform(30,46),2,z+1.4,'#9aa7c4'); 
    return m
def quill():
    m=Micro(26,100,8,'quill')
    for y in range(100):
        x=8+(y/100)**2*9; m.box(x-1,y,3,x+1,y+1,5,'#fff3e0' if y>14 else INK)
        if y>30: w=(1-((y-66)/36)**2); w=max(0,w)*9; m.box(x-w,y,3.4,x+w*.9,y+1,4.8,PK3 if (y//5)%4 else PK2); m.box(x-1,y,3,x+1,y+1,5,WH)
    return m
def boat(lamp=True,c=PK2):
    m=Micro(22,30,64,'boat')
    for z in range(64): q=1-abs(z-32)/32; w=9.6*min(1,q*2.1)**.6; lift=(1-min(1,q*2.4))**2*9; m.box(11-w,lift,z,11+w,6+lift,z+1,'#a5653b'); m.box(11-w+1.4,2+lift,z,11+w-1.4,7+lift,z+1,None if q>.12 else '#a5653b'); m.box(11-w,5+lift,z,11+w,6+lift,z+1,GD)
    m.box(3,2,14,19,3,50,'#c98b56'); 
    for z in(18,46): [m.box(x,3,z,x+1.4,22,z+1.4,CR) for x in(3,17.6)]
    m.box(1,22,14,21,24,50,c); m.box(3,24,16,19,26,48,c); m.box(6,26,18,16,27.4,46,WH)
    for z in range(14,50,4): m.box(1,20,z,2,22,z+2,WH); m.box(20,20,z,21,22,z+2,WH)
    if lamp: m.box(9.4,15,31,12.6,20,34,'#fff0b8'); m.glow('#fff0b8',3)
    return m
# ---- art ----
def brush(c1,c2,L=110):
    m=Micro(16,L,16,'brush'+c1); m.cyl(1,8,8,3.4,26,L-10,'#fff3e0',2.2); m.cyl(1,8,8,2.4,L-24,L,NV,1.4); m.cyl(1,8,8,5,18,30,GD,4); m.cyl(1,8,8,5.2,20.5,22,GD2); m.cyl(1,8,8,2,0,19,c1,6.4); m.speckle(c1,[c2],.4,1,2); return m
def easel():
    W,H=96,72; m=Micro(W+10,H+44,30,'easel'); wd,wd2='#b9824e','#9a6638'
    for s in(0,1): line(m,(18 if s else W-8,0,24),(44 if s else W-34,H+40,4),1.9,wd)
    line(m,(W/2+5,0,2),(W/2+5,H+36,5),1.7,wd2); m.box(2,24,14,W+8,29,24,wd); 
    m.box(3,29,14,W+7,29+H+4,18,GD); m.box(7,33,17,W+3,29+H,19,'#fffaf0'); r=rng('paint'); iw,ih=W-6,H-6
    sk=['#ffd9c4','#ffc4cf','#f6b5d4','#c7b6ea','#9fc6f5']
    for x in range(iw):
        for y in range(ih):
            u,v=x/iw,y/ih; c=sk[min(4,max(0,int(v*5+math.sin(x*.18+y*.3)*.35)))]
            if math.hypot(x-62,y-32)<9: c='#fff2b0' if math.hypot(x-62,y-32)<6.6 else '#ffd98a'
            if v<.40+.10*math.sin(u*7+.6): c='#8fb7d8' if (x+y)%7 else '#a4c8e4'
            if v<.30+.06*math.sin(u*9+2): c='#6fae8e' if (x*3+y)%5 else '#84c09c'
            if v<.16+.03*math.sin(u*13): c='#57986f' if (x+2*y)%6 else '#f8b9cf'
            t=((x-24)/17)**2+((y-40)/13)**2
            if t<1+.22*math.sin(x*1.1)*math.cos(y*1.3): c=[PK,PK2,PK3,'#ffffff','#f7a3c2'][int(r.integers(0,5))]
            elif 21<x<27 and 6<y<34: c='#7a4a50'
            m.box(8+x,34+y,18,9+x,35+y,20,c)
    return m
def palette_():
    m=Micro(64,5,48,'palt'); m.sup(32,2.5,24,31,2.6,23,'#d9a066',2.2); m.cyl(1,46,12,5,0,5,None); 
    for (x,z,c) in((14,18,'#ee4d5f'),(22,34,'#ff9a3d'),(36,38,'#ffd23f'),(50,30,'#35b5a7'),(30,12,'#8a5fe0'),(18,26,PK2)): m.ball(x,3.6,z,4.6,c,.6)
    return m
def tube(c):
    m=Micro(16,44,14,'tube'+c); m.cyl(1,8,7,4,38,44,WH); m.sup(8,20,7,7,19,4.6,'#f3f1f6',4); m.box(0,12,0,16,27,14,None) if False else None; m.paint(lambda x,y,z:(y>11)&(y<28),c); m.box(1,0,4,15,3,10,'#d9d6e2'); return m
# ---- coding ----
def bot():
    A,B,C,G2,EY='#e9edf6','#c3cbe0','#2a3350',PK2,'#5cf0ff'; P=[]
    h=Micro(30,26,24,'bot.h'); h.sup(15,12,12,14,10,11,A,5); h.box(4,6,21,26,18,24,C); 
    for x in(8,18): h.box(x,9,23,x+4,15,24,EY)
    h.box(12,7,23,18,8,24,EY); h.box(14,22,11,16,25,13,B); h.ball(15,25,12,1.8,G2); h.box(0,9,9,2,15,15,G2); h.box(28,9,9,30,15,15,G2); h.glow(EY,3)
    b=Micro(26,24,18,'bot.b'); b.sup(13,12,9,12,11.6,8,A,5); b.box(6,8,16,20,17,18,C); b.box(8,13,17,18,14,18,EY); b.box(8,10,17,14,11,18,PK2); b.box(2,3,3,24,5,15,G2); b.glow(EY,3)
    a=Micro(8,24,8,'bot.a'); a.sup(4,17,4,3.4,6.6,3.4,B,4); a.sup(4,6,4,3.8,5.6,3.8,A,4); a.box(1,0,1,7,2,7,G2)
    l=Micro(9,14,12,'bot.l'); l.sup(4.5,9,5,3.2,5,3.2,B,4); l.sup(4.5,3,6,4.4,3,5.8,A,4); return h,b,a,l
# ---- quiz ----
QM=['.######.','########','###..###','###..###','.....###','...#####','...####.','...###..','...###..','........','...###..','...###..']
def bigq():
    k=5; g=QM; W=len(g[0])*k; m=Micro(W+4,len(g)*k+2,14,'bigq')
    for r,row in enumerate(g):
        for i,h in enumerate(row):
            if h=='#': m.box(2+i*k,(len(g)-1-r)*k,1,2+(i+1)*k,(len(g)-r)*k,13,'#f3c24b')
    m.speckle('#f3c24b',['#ffd76b','#e2a52f'],.35,1,2); return m
# ---- ideas ----
def rocket():
    m=Micro(52,124,52,'rocket'); c=26; A,B='#fffaf4','#e8e3ee'
    m.cyl(1,c,c,9,6,12,INK,11); m.cyl(1,c,c,12,14,34,A,14); m.cyl(1,c,c,14,34,74,A); m.cyl(1,c,c,14,74,92,A,11); m.cyl(1,c,c,11,92,110,PK2,3.4); m.cyl(1,c,c,3.4,110,116,PK2,1.4); m.cyl(1,c,c,.9,116,124,GD); m.cyl(1,c,c,14.6,32,36,GD); m.cyl(1,c,c,11.8,90,94,GD); m.cyl(1,c,c,14.4,44,48,NV); m.cyl(1,c,c,12.4,13,17,NV)
    for (y,r) in((66,6.2),(82,4)): m.cyl(2,c,y,r,c+4,c+15.4,GD); m.cyl(2,c,y,r-1.8,c+4,c+16.4,'#9fe3ff')
    for a in range(4):
        for k in range(16):
            y=6+k; w=24-k*.9
            if a==0: m.box(c+9,y,c-1.6,c+min(25.5,w+2),y+1.4,c+1.6,PK2)
            if a==1: m.box(c-min(25.5,w+2),y,c-1.6,c-9,y+1.4,c+1.6,PK2)
            if a==2: m.box(c-1.6,y,c+9,c+1.6,y+1.4,c+min(25.5,w+2),PK2)
            if a==3: m.box(c-1.6,y,c-min(25.5,w+2),c+1.6,y+1.4,c-9,PK2)
    for k in range(12): m.box(c+24-k*.2,0,c-1.6,c+25.5,8,c+1.6,PK2) if k==0 else None
    mtext(m,'ITH',c,50,c+12,c+15.3,NV,1,'c'); m.glow('#9fe3ff',2); return m
def vanes():
    m=Micro(70,70,6,'vanes'); 
    for a in range(4):
        t=a*math.pi/2+.2; d=np.array((math.cos(t),math.sin(t),0)); n=np.array((-d[1],d[0],0)); line(m,(35,35,3),np.array((35,35,3))+d*33,1.1,'#a5653b')
        for q in np.arange(8,33,.8):
            for w in np.arange(1,8,.8): p=np.array((35,35,2.4))+d*q+n*w; m.box(*(p-.6),*(p+.6),WH if int(q/5)%2 else PK)
    m.cyl(2,35,35,3.4,1,6,GD); return m
# ---- speaking ----
def mic():
    m=Micro(34,96,34,'mic'); c=17; m.cyl(1,c,c,14,0,3,INK); m.cyl(1,c,c,11,3,6,GD); m.cyl(1,c,c,2.2,6,48,'#d7dcea'); m.cyl(1,c,c,3.4,26,30,GD); m.cyl(1,c,c,3.2,46,52,GD); m.sup(c,72,c,13,21,13,'#e8ebf4',2.6); m.paint(lambda x,y,z:(y>51)&((np.floor(y).astype(int)%4)==0),'#aab2c9','#e8ebf4'); m.paint(lambda x,y,z:(y>66)&(y<72),GD); m.box(c-2,54,c+8,c+2,90,c+14,GD); return m
# ---- utsav ----
BULB=['#fff0b8','#ffb3d0','#a8f0e8']
def wheel():
    R=54; m=Micro(2*R+4,2*R+4,10,'wheel'); c=R+2
    for z in(0,8): ring(m,2,c,c,R,2.6,z,z+2,PK); ring(m,2,c,c,R*.62,1.8,z,z+2,WH); ring(m,2,c,c,R*.26,1.8,z,z+2,GD)
    for k in range(12):
        a=k/12*2*math.pi; d=(math.cos(a),math.sin(a))
        for z in(1,9): line(m,(c+d[0]*5,c+d[1]*5,z),(c+d[0]*R,c+d[1]*R,z),.7,WH if k%2 else PK2)
        line(m,(c+d[0]*(R-1),c+d[1]*(R-1),0),(c+d[0]*(R-1),c+d[1]*(R-1),10),1.2,GD)
    for k in range(48):
        a=(k+.5)/48*2*math.pi
        for z in(0,8.8): x,y=c+math.cos(a)*(R-1.2),c+math.sin(a)*(R-1.2); m.box(x-1,y-1,z-.2,x+1,y+1,z+1.4,BULB[k%3])
    for k in range(24):
        a=(k+.5)/24*2*math.pi
        for z in(0,8.8): x,y=c+math.cos(a)*R*.605,c+math.sin(a)*R*.605; m.box(x-1,y-1,z-.2,x+1,y+1,z+1.4,BULB[k%3])
    m.cyl(2,c,c,6,0,10,GD); m.cyl(2,c,c,3.4,0,10,PK2); [m.glow(b,3) for b in BULB]; return m
def gondola(i=0):
    m=Micro(18,24,16,'gond%d'%i); C=[PK2,TL2,GD][i%3]; m.box(1,0,1,17,8,15,C); m.box(2.4,1.4,2.4,15.6,9,13.6,None); m.box(1,6,1,17,8,15,WH); m.box(2.4,5,2.4,15.6,9,13.6,None)
    for x in(1,15.4): 
        for z in(1,13.4): m.box(x,8,z,x+1.6,18,z+1.6,WH)
    m.cyl(1,9,8,10.4,18,21,C,6); m.cyl(1,9,8,6,21,23,WH,2); m.box(7.6,14,7,10.4,18,9.6,'#fff0b8'); m.glow('#fff0b8',3); return m
def carousel():
    R=26; m=Micro(2*R+4,54,2*R+4,'carou'); c=R+2; m.cyl(1,c,c,R,0,3,PK); m.cyl(1,c,c,R,2,3.4,GD,inner=R-2); m.cyl(1,c,c,5,3,36,WH); m.cyl(1,c,c,5.6,10,12,GD); m.cyl(1,c,c,5.6,24,26,PK2)
    for k in range(17):
        r=R+1-k*1.55
        G=np.indices((m.W,m.H,m.D)).astype(float)+.5; d=np.hypot(G[0]-c,G[2]-c); a=np.arctan2(G[2]-c,G[0]-c); s=(d<=r)&(d>r-3.4)&(G[1]>=36+k*.9)&(G[1]<37.6+k*.9); st=(np.floor((a+math.pi)/(2*math.pi)*16).astype(int)%2)==0; m.c[s&st]=m._i(PK2); m.c[s&~st]=m._i(WH)
    m.ball(c,52,c,2,GD)
    for k in range(16): a=k/16*2*math.pi; x,z=c+math.cos(a)*(R+.4),c+math.sin(a)*(R+.4); m.box(x-1,34,z-1,x+1,36,z+1,BULB[k%3])
    for k in range(6):
        a=k/6*2*math.pi; x,z=c+math.cos(a)*18,c+math.sin(a)*18; m.box(x-.6,3,z-.6,x+.6,37,z+.6,GD); y=9+(k%2)*5; t=np.array((-math.sin(a),0,math.cos(a))); C=[CR,PK,TL2][k%3]
        for q in np.arange(-5,5.1,.8): p=np.array((x,y+4,z))+t*q; m.box(*(p-(1.7,2,1.7)),*(p+(1.7,2,1.7)),C)
        p=np.array((x,y+8,z))+t*5.6; m.box(*(p-(1.5,3,1.5)),*(p+(1.5,2.6,1.5)),C); p=p+t*2; m.box(*(p-(1.2,.2,1.2)),*(p+(1.2,2.2,1.2)),C)
        for q in(-4,4):
            p=np.array((x,y+.4,z))+t*q; m.box(*(p-(.8,2.4,.8)),*(p+(.8,2,.8)),C)
        p=np.array((x,y+6.4,z)); m.box(*(p-(2,.6,2)),*(p+(2,.9,2)),PK2)
    [m.glow(b,3) for b in BULB]; return m
def elephant():
    m=Micro(34,40,48,'eleph'); A,A2='#cfc6d6','#b9aec4'; m.sup(17,20,20,11.5,11,15,A,2.8); 
    for x in(9,25): 
        for z in(10,29): m.cyl(1,x,z,4.4,0,14,A); m.cyl(1,x,z,4.6,0,2,GD); 
    m.sup(17,27,35,8.4,8.6,7.6,A,2.8); 
    for x in(5,29): m.sup(x,27,32,5.4,8,2.2,A2,2.6); m.sup(x,26.6,33.4,3.4,5.4,1.2,PK,2.6)
    for k in range(20): y=26-k*1.1; z=42+math.sin(k*.16)*3.4; m.ball(17,y,z,3.2-k*.07,A)
    for x in(12,22): line(m,(x,21,40),(x,18.6,46),1,WH)
    for x in(12.4,21.6): m.box(x-1,28,41.4,x+1,30.4,43.4,INK)
    m.speckle(A,['#dbd3e1',A2],.25,1,2); G=np.indices((34,40,48)).astype(float)+.5; bl=(m.c>0)&(G[2]>11)&(G[2]<28)&(G[1]>15); m.c[bl]=m._i(PK2); m.c[bl&((G[2]<12.6)|(G[2]>26.4)|(G[1]<17))]=m._i(GD); m.box(12,30,13,22,33,27,NV); m.box(13,33,14,21,34,26,GD); m.box(14.6,33,36.6,19.4,36,41.6,GD); return m
def buzzer(c):
    m=Micro(18,24,18,'buzz'+c); m.cyl(1,9,9,7,0,12,'#e9e1f0',6); m.cyl(1,9,9,8,12,14,GD); G=np.indices((18,24,18)).astype(float)+.5; d=np.sqrt((G[0]-9)**2+((G[1]-13.6)*1.25)**2+(G[2]-9)**2); m.c[(d<6.6)&(G[1]>=14)]=m._i(c); m.glow(c,2); return m
def lantern(c=PK2):
    m=Micro(14,20,14,'lant'+c); m.cyl(1,7,7,4,1,5,c,6.2); m.cyl(1,7,7,6.4,5,14,c); m.cyl(1,7,7,6.2,14,17,c,3.4); m.cyl(1,7,7,3,0,1.4,'#fff0b8'); m.glow(c,3); m.glow('#fff0b8',3); return m
def diya():
    m=Micro(12,10,12,'diya'); m.cyl(1,6,6,3,0,3,'#c8683f',5.4); m.cyl(1,6,6,5.6,3,4,GD); m.box(5,4,5,7,7,7,'#fff0b8'); m.box(5.4,7,5.4,6.6,9,6.6,'#ffb84a'); m.glow('#fff0b8',3); m.glow('#ffb84a',3); return m
def gate_letters(): return None
