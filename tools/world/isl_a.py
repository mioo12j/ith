"""Science, Mathematics, Writing, Art, Coding."""
from props import *
SUN=dict(sun=(-.60,.50,.62),suncol=(2.0,1.8,1.55),sky=(.70,.80,.98))
def put(I,S,name,extra=None,rays=44,**k): f,q=mesh(I,**{**SUN,**k},rays=rays); pack(name,[('still',(0,0,0),f,q)]+S.parts,dict(put=S.put,**(extra or {})))
def clearfor(I,spots,r=2.4):
    """leave room where the cast will stand. spots are offsets from the platform centre"""
    W,D,Tz,G_,ry,wz=SPEC[I.name]; 
    for (dx,dz) in spots: x,z=52+dx-(52-W//2),Tz+dz; x=W//2+dx; I.noflora[int(x-r):int(x+r+1),int(z-r):int(z+r+1)]=True
def peak(X,Z,cx,cz,h,w,s): return h*np.clip(1-np.hypot((X-cx)/w,(Z-cz)/w),0,1)**1.2*(.86+.30*fbm(X/7,Z/7,s))
def snowcap(I,lo,hi,n='snow',rock='slate'):
    for x in range(I.W):
        for z in range(I.D):
            t=I.hm[x,z]
            if t<lo: continue
            s=max(abs(I.hm[min(I.W-1,x+1),z]-t),abs(I.hm[x,min(I.D-1,z+1)]-t),abs(I.hm[max(0,x-1),z]-t),abs(I.hm[x,max(0,z-1)]-t))
            I.b[x,max(0,t-5):t+1,z]=ID[rock] if (x*7+z*3+t)%9 else ID['stone']; I.t[x,t,z]=0
            if t>=hi+2.5*noise(x/5,z/5,3) or (t>=lo+2 and s<=1): I.b[x,t-(1 if s<4 else 0):t+1,z]=ID[n]
# ------------------------------------------------------------------ science
def science():
    G=32; I=Isl(100,104,92,'science'); S=Set()
    def hf(X,Z,e):
        m=np.maximum.reduce([peak(X,Z,24,18,50,24,3),peak(X,Z,52,9,34,20,5),peak(X,Z,84,15,40,21,7)]); pl=11*ss(17.5,12,np.hypot((X-62),(Z-37)*1.05)); return np.maximum(m*ss(50,34,Z),pl)*np.clip(e*7,0,1)+1.2*fbm(X/10,Z/10,2)*ss(52,44,Z)
    island(I,50,48,44,39,G,23,hf,seed=11,edge=.24); snowcap(I,G+8,G+15)
    g=rng('sg'); nz=fbm(*np.meshgrid(np.arange(I.W)/8,np.arange(I.D)/8,indexing='ij'),s=4)
    for x in range(I.W):
        for z in range(I.D):
            t=I.hm[x,z]
            if t>=0 and t<G+8 and I.b[x,t,z]==ID['grass'] and nz[x,z]+.35*(t-G)/8>.02: I.b[x,t,z]=ID['snowgrass']; I.t[x,t,z]=0
    # frozen tarn
    for x in range(16,42):
        for z in range(42,58):
            if ((x-29)/10.5)**2+((z-50)/5.6)**2<1+.2*noise(x/3,z/3,8): I.b[x,G:G+5,z]=0; I.b[x,G,z]=ID['ice']; I.b[x,G-1,z]=ID['ice']; I.hm[x,z]=G; I.noflora[x,z]=True
    lay(I,'science')
    # observatory on its terrace
    P=G+11; cx,cz=62,37
    for x in range(40,86):
        for z in range(18,58):
            d=math.hypot(x+.5-cx,z+.5-cz)
            if d<13.5 and I.hm[x,z]>=0:
                I.b[x,P+1:P+20,z]=0; I.b[x,min(P,max(0,I.top(x,z))):P+1,z]=ID['stonebrick']; I.b[x,P,z]=ID['pave']; I.hm[x,z]=P; I.noflora[x,z]=True
                if 12.4<d: I.box(x+.1,P+1,z+.1,x+.9,P+1.9,z+.9,'whitebrick')
            if d<8.6: 
                n='white' if d>7.4 else 'plank_birch'; 
                for y in range(P+1,P+8): I.b[x,y,z]=ID['navy' if y in(P+1,) else 'gold' if y==P+7 else n] if d>7.4 else (ID['plank_birch'] if y==P+1 else 0)
                if d<=7.4: I.b[x,P+7,z]=ID['plank_birch']
    for a in range(12):
        t=a/12*2*math.pi; x,z=cx+math.cos(t)*8.45,cz+math.sin(t)*8.45
        if math.sin(t)>-.3 and a not in(3,): I.box(x-.6,P+3,z-.6,x+.6,P+5.4,z+.6,'windowwarm',glow=1)
    I.box(cx-1.2,P+1,cz+7.9,cx+1.2,P+4,cz+8.9,'plank_teak',uvrot={4}); I.box(cx-1.6,P+4,cz+7.6,cx+1.6,P+4.4,cz+9.8,'gold'); 
    S.add('dome',dome(),(cx,P+8,cz),7.4,.35,origin=(-20,0,-20))
    # steps down to the line
    for k in range(12): 
        for x in range(60,65):
            z=51+k; y=P-k
            if y<=G: break
            I.b[x,y:y+7,z]=0; I.b[x,G:y,z]=ID['stonebrick']; I.stair(x,y-.0,z,'whitebrick',3); I.noflora[x,z]=True; I.hm[x,z]=y-1
    for (x,z,h,yw) in((80,46,6.6,-.5),(88,52,5.2,-.2)):
        y=max(G+1,I.top(x,z)+1); I.fill(x-1,y-2,z-1,x+2,y+1,z+2,'concrete'); I.box(x+.2,y+1,z+.2,x+.8,y+4,z+.8,'charcoal'); S.add('dish%d'%(x%7),dish(),(x+.5,y+5.8,z+.8),h,yw,origin=(-13,-13,-3))
    S.add('ringA',armilla(26,GD),(29,G+16,49),4.6,0,origin=(-27,-1.5,-27)); S.add('ringB',armilla(21,PK2),(29,G+16,49),4.6,0,origin=(-22,-1.5,-22)); S.add('ringC',armilla(16,WH),(29,G+16,49),4.6,0,origin=(-17,-1.5,-17)); m=planet(6,'#ffd36b','#ffb347',3); m.glow('#ffd36b',3); S.add('core',m,(29,G+16,49),5.4,0,origin=(-7,-7,-7))
    S.add('sat',saturn(),(80,G+30,30),5,.3,origin=(-15,-8,-15)); S.add('moon',planet(7,'#e9e4f5','#cfc7e6',4),(46,G+34,24),5,0,origin=(-8,-8,-8)); S.add('blue',planet(5,'#7cc4ee','#b9e2a6',5),(64,G+31,44),4.4,0,origin=(-6,-6,-6))
    I.fill(28,G,48,31,G+1,51,'navy'); I.box(28.7,G+1,48.7,30.3,G+2.2,50.3,'gold'); I.box(29.2,G+2.2,49.2,29.8,G+7.2,49.8,'gold')
    halt(I,34,G,64,17,'SCIENCE','science')
    string(I,(46,P+13,30),(24,G+25,34),3); string(I,(40,G+6,60),(58,P+3,49),1.4)
    for x,z,y in((40,60,G+1),(46,30,P-3)): I.box(x+.4,y,z+.4,x+.6,y+6 if x==40 else P+13,z+.6,'plank_teak')
    cherry(I,9,52,9,5,1); cherry(I,82,60,11,6,2); cherry(I,44,56,7,4,3); cherry(I,90,64,7,4,4); cherry(I,76,79,7,4,6); cherry(I,8,70,7,4,7)
    for (x,z,h) in((38,38,10),(34,33,12),(43,43,8),(73,52,8),(20,40,11),(12,46,9),(90,42,9),(94,50,8),(30,36,9),(17,49,7),(70,14,9),(38,24,9)): pine(I,x,z,h,.85)
    for (x,z) in((52,76),(34,72),(64,74),(86,72),(20,66)): rock(I,x,I.top(x,z),z,1.5,'slate')
    clearfor(I,[(-24,11),(-14,12),(6,11),(16,12),(24,10)]); flora(I,.22,('f_blue','f_white','f_pink','f_violet'),.10); fluff(I,.8); ivy(I,34); ores(I,['cyanite','amethyst','rosequartz'],.005); put(I,S,'science')
# ------------------------------------------------------------------ mathematics
def chhatri(I,x,y,z,r=2,c='sandbrick',d='pink'):
    for a in(0,2*r): 
        for b in(0,2*r): I.box(x+a+.2,y,z+b+.2,x+a+.8,y+3,z+b+.8,'white')
    I.box(x-.3,y+3,z-.3,x+2*r+1.3,y+3.5,z+2*r+1.3,c)
    for k in range(5): q=[0,.25,.8,1.5,2.1][k]; I.box(x+q,y+3.5+k*.55,z+q,x+2*r+1-q,y+4.05+k*.55,z+2*r+1-q,d)
    I.box(x+r+.3,y+6.2,z+r+.3,x+r+.7,y+7.2,z+r+.7,'gold')
def maths():
    G=34; I=Isl(104,100,96,'maths'); S=Set(); T=70.5
    def hf(X,Z,e): return 1.0*fbm(X/12,Z/12,2)*ss(18,8,Z)
    island(I,52,48,47,42,G,24,hf,seed=23,edge=.20,strat=('claybands','redsand','sandstone','claybands','granite','sandstone'),top='grass')
    nz=fbm(*np.meshgrid(np.arange(I.W)/9,np.arange(I.D)/9,indexing='ij'),s=14)
    for x in range(I.W):
        for z in range(I.D):
            if I.hm[x,z]>=0 and (nz[x,z]>.02 or 16<z<64 and 20<x<84): I.b[x,I.hm[x,z],z]=ID['sand']; I.t[x,I.hm[x,z],z]=0
    # the stepwell: every ring one course lower, with crossed flights of stairs on each face
    X0,X1,Z0,Z1=24,80,20,62; N_=11
    for x in range(X0-2,X1+2):
        for z in range(Z0-2,Z1+2): I.b[x,G+1:G+4,z]=0; I.b[x,G-1:G+1,z]=ID['sandbrick']; I.b[x,G,z]=ID['pave']; I.hm[x,z]=G; I.noflora[x,z]=True
    for k in range(N_):
        o=int(round(k*1.25)); a0,a1,b0,b1=X0+o,X1-o,Z0+o,Z1-o; I.fill(a0,G-k,b0,a1,G-k+1,b1,'air'); 
    clay=tint('#f0b79c'); clay2=tint('#e59f86'); pale=tint('#fff1dd')
    for x in range(X0,X1):
        for z in range(Z0,Z1):
            t=I.top(x,z)
            if t<G:
                k=G-t; side=min(x-X0,X1-1-x)<min(z-Z0,Z1-1-z); c=z if side else x                # which wall, and how far along it
                fl=((c+k)%10)<2 or ((c-k)%10)<2                                                    # crossed flights of stairs
                for y in range(max(0,t-2),t+1): I.b[x,y,z]=ID['sandstep' if fl else 'sandstone']; I.t[x,y,z]=pale if fl else (clay if k%2 else clay2)
                if fl and k<N_-1:
                    if side: d=.5 if x<(X0+X1)/2 else 0; I.box(x+.5-d,t+1,z,x+1-d,t+1.5,z+1,'sandstep',pale)
                    else: d=.5 if z<(Z0+Z1)/2 else 0; I.box(x,t+1,z+.5-d,x+1,t+1.5,z+1-d,'sandstep',pale)
                I.hm[x,z]=t
    lowest=G-N_+1; aqua=tint('#4fd6cb')
    for x in range(X0,X1):
        for z in range(Z0,Z1):
            for y in range(lowest,lowest+4):
                if I.b[x,y,z]==0: I.b[x,y,z]=ID['paint']; I.t[x,y,z]=aqua
    for i in range(22):
        q=rng(('lp',i)); x,z=int(q.integers(X0+9,X1-9)),int(q.integers(Z0+9,Z1-9))
        if I.b[x,lowest+3,z]==ID['paint']: I.quad((x,lowest+3.93,z+1),(1,0,0),(0,0,-1),'lily',0,(0,0,16,16),0,0,(0,1,0)); (I.cross(x,lowest+3.9,z,'f_pink',w=10,h=10) if i%2 else None)
    for x in range(X0-2,X1+2):
        for z in(Z0-2,Z1+1): 
            if not(48<=x<56 and z>40): I.box(x+.1,G+1,z+.2,x+.9,G+1.9,z+.8,'jali'); I.box(x,G+1.9,z+.1,x+1,G+2.1,z+.9,'white')
    for z in range(Z0-2,Z1+2):
        for x in(X0-2,X1+1): I.box(x+.2,G+1,z+.1,x+.8,G+1.9,z+.9,'jali'); I.box(x+.1,G+1.9,z,x+.9,G+2.1,z+1,'white')
    lay(I,'maths')
    # the pink palace of windows
    pk=tint('#ffd0dc'); L=[(30,74,7),(33,71,5),(37,67,5),(42,62,4),(47,57,4)]; y=G+1; zf=17
    for i,(a,b,h) in enumerate(L):
        I.fill(a,y,7+i,b,y+h,zf-i,'plaster',pk); I.box(a-.4,y+h-.35,7+i-.3,b+.4,y+h,zf-i+.5,'white'); 
        for x in range(a+1,b-2,4): 
            I.box(x+.2,y+1.1,zf-i,x+2.8,y+h-1.1,zf-i+.7,'plaster',tint('#ffc2d3')); I.box(x+.7,y+1.5,zf-i+.66,x+2.3,y+h-1.7,zf-i+.76,'windowdark' if (x+i)%3 else 'windowwarm',glow=0 if (x+i)%3 else 1); I.box(x+.1,y+h-1.15,zf-i,x+2.9,y+h-.8,zf-i+1.1,'white'); I.box(x+.8,y+h-.8,zf-i,x+2.2,y+h-.3,zf-i+.8,'plaster',tint('#ffc2d3')); I.box(x+.5,y+.9,zf-i,x+2.5,y+1.15,zf-i+1,'gold')
        y+=h
        for x in(a,b-1): I.box(x+.1,y,zf-i-1,x+.9,y+1.2,zf-i-.2,'white'); I.box(x+.3,y+1.2,zf-i-.8,x+.7,y+1.9,zf-i-.4,'gold')
    chhatri(I,49,y,7,2,'white','pink'); 
    for x in(26,75): I.fill(x,G+1,11,x+5,G+13,16,'plaster',pk); chhatri(I,x,G+13,11,2,'white','pink'); [I.box(x+1.6,G+3+4*q,15.96,x+3.4,G+5.4+4*q,16.1,'windowdark') for q in range(2)]
    for (x,z) in((19,26),(82,26),(19,56),(82,56)): I.fill(x,G+1,z,x+5,G+2,z+5,'sandbrick'); chhatri(I,x,G+2,z,2,'sandbrick','teal' if z>40 else 'pink')
    cy=G+9
    S.add('cube',solid_cube(),(38,cy,40),5.4,0,origin=(-10,-10,-10)); S.add('pyr',solid_pyr(),(66,cy-1,42),4.8,0,origin=(-13,-9,-13)); S.add('oct',solid_oct(),(52,cy+5,36),7.4,0,origin=(-11,-12,-11)); S.add('tor',solid_torus(),(45,cy+9,30),4.6,0,origin=(-14,-14,-4)); S.add('pi',sym(PI,PK2),(61,cy+9,32),5,0,origin=(-9,-9,-3)); S.add('sig',sym(SIG,TL2),(29,cy+7,34),4.4,0,origin=(-7,-10,-3)); S.add('inf',sym(INF,GD),(75,cy+7,34),4.4,0,origin=(-11,-6,-3))
    for q,(c,x,yy) in enumerate((('+',34,cy+14),('-',70,cy+14))): S.add('op%d'%q,sym(c,NV,2,5),(x,yy,34),5,0,origin=(-4,-8,-2))
    halt(I,6,G,68,15,'MATHS','maths'); 
    for (x,z,h,r,s) in((12,56,11,6,1),(97,56,8,4.6,2),(12,30,10,5.5,3),(92,28,10,5.5,4),(26,82,8,4.6,5),(6,46,7,4,7),(96,44,7,4,8)): cherry(I,x,z,h,r,s,puffs=7 if h>9 else 6)
    for (x,z,h) in((18,42,9),(88,42,10),(94,70,8),(16,18,10),(88,16,9)): palm(I,x,z,h)
    for (x,z) in((22,65),(80,65),(46,66),(57,66)): 
        if I.hm[x,z]>=0: lamppost(I,x,G+1,z,3)
    clearfor(I,[(-26,12),(-14,13),(0,13),(14,13),(26,12)]); flora(I,.20,('f_mari','f_pink','f_white','f_yellow'),.12); fluff(I,.8); ivy(I,26); put(I,S,'maths')
# ------------------------------------------------------------------ writing
def writing():
    G=32; I=Isl(100,90,92,'writing'); S=Set()
    def hf(X,Z,e): return (13*np.exp(-(((X-14)/12)**2+((Z-18)/12)**2))+16*np.exp(-(((X-84)/14)**2+((Z-16)/11)**2))+9*np.exp(-(((X-50)/18)**2+((Z-8)/7)**2)))*np.clip(e*6,0,1)+1.1*fbm(X/10,Z/10,2)*ss(52,40,Z)
    island(I,50,48,44,39,G,21,hf,seed=31,edge=.24)
    for x in range(4,96):
        for z in range(12,58):
            q=((x-50)/34)**2+((z-34)/17.5)**2+.22*noise(x/6,z/6,6)
            if q<1 and I.hm[x,z]>=0: I.b[x,G:,z]=0; I.b[x,G,z]=ID['water']; I.b[x,G-1,z]=ID['sand']; I.t[x,G,z]=tint('#d8ecff'); I.hm[x,z]=G; I.noflora[x,z]=True
            elif q<1.12 and I.hm[x,z]>G: I.b[x,G+1:,z]=0; I.b[x,G,z]=ID['grass']; I.t[x,G,z]=GRASS[5]; I.hm[x,z]=G
    lay(I,'writing')
    # the book lies open on an islet
    for x in range(30,72):
        for z in range(22,48):
            if ((x-51)/19)**2+((z-35)/11)**2<1+.12*noise(x/4,z/4,2): I.b[x,G-1:G+1,z]=ID['dirt']; I.b[x,G,z]=ID['grass']; I.t[x,G,z]=GRASS[6]; I.hm[x,z]=G; I.noflora[x,z]=False
    for k in range(9): I.fill(32,G+1,24+k,70,G+1+max(0,7-k),25+k,'stonebrick') if False else None
    for (a,b) in((36,40),(62,66)): 
        for k in range(12): I.box(a,G+1,25+k*1.2,b,G+1+max(.4,(11-k)*1.02),26.2+k*1.2,'plank_teak')
    S.add('book',book(),(51,G+2.4,44.5),4.9,0,origin=(-66,0,-88)); S.add('leaf',leafpage(),(51,G+2.4,44.5),4.9,0,origin=(0,0,-83)); S.add('quill',quill(),(78,G+1,44),4,-.3,origin=(-7,0,-4))
    I.box(76,G+1,42.4,80,G+3.4,46,'navy'); I.box(76.6,G+3.4,43,79.4,G+4,45.4,'gold'); I.box(77.1,G+3.9,43.4,78.9,G+4.1,45,'charcoal')
    for i,(n,c) in enumerate((('A',PK2),('a',TL2),('B',GD),('?',NV),('&',PK2),('!',GD))): S.add('ch%d'%i,sym(n,c,2,4),(40+i*4,G+20+i%3*3,34),3.6,0,origin=(-7,-10,-2))
    import json as J; hx=J.load(open(HERE+'/aksh.json')) if os.path.exists(HERE+'/aksh.json') else {}
    for i,(k,g) in enumerate(hx.items()): S.add('ak%d'%i,sym(g,[TL2,PK2,NV,GD,'#8a5fe0'][i%5],1,4),(34+i*7,G+26+i%2*4,30),4.4,0,origin=(-len(g[0])/2,-len(g)/2,-2))
    S.add('boat',boat(),(20,G+.55,38),1.7,1.2,origin=(-11,0,-32)); S.add('boat2',boat(True,TL2),(82,G+.55,34),1.5,-1.0,origin=(-11,0,-32))
    for z in range(49,60): 
        for x in(28,29): I.box(x,G+.9,z,x+1,G+1.1,z+1,'plank_teak')
        if z%3==0: [I.box(x,G-1,z+.3,x+.3,G+1.9,z+.6,'log_oak') for x in(27.8,30)]
    lamppost(I,30.4,G+1,50,2.4); 
    # a writer's cottage
    I.fill(8,G,42,17,G+1,51,'stonebrick'); y=G+1
    for x in range(8,17):
        for z in range(42,51): I.b[x,y:y+12,z]=0; I.hm[x,z]=G; I.noflora[x,z]=True
    I.fill(8,y,42,17,y+4,51,'plaster'); [I.fill(x,y,z,x+1,y+4,z+1,'log_cherry') for x in(8,16) for z in(42,50)]; I.box(11,y,50.98,13,y+3,51.15,'plank_teak',uvrot={4}); I.box(13.7,y+1.2,50.98,15.6,y+2.9,51.12,'windowwarm',glow=1); I.box(8.7,y+1.2,50.98,10.4,y+2.9,51.12,'windowwarm',glow=1); I.box(16.98,y+1.2,45,17.12,y+2.9,48,'windowwarm',glow=1); gable(I,8,42,17,51,y+4,'rooftile',over=1,axis='x',end='plaster',ridge='plank_painted'); I.fill(9,y+5,44,11,y+10,46,'brick')
    halt(I,58,G,64,17,'WRITING','writing')
    TT=[tints('#ffffff','#ffe9c9',4),tints('#fff0dc','#ffd9a8',4),tints('#ffe2c0','#ffc98f',4)]
    cherry(I,9,34,11,6,1,puffs=7); cherry(I,92,44,12,6.5,2,puffs=8); cherry(I,6,58,9,5,3); cherry(I,34,17,9,5.5,4); cherry(I,68,15,10,6,5); cherry(I,93,66,8,4.6,6); cherry(I,74,79,8,4.6,8)
    for (x,z,h,r,s) in((12,30,12,6.5,1),(88,32,12,6,2),(50,10,11,6,3)): cherry(I,x,z,h,r,20+s,wood='log_chinar',leaf='leaf_chinar',pal=TT,puffs=7,ground=False)
    for (x,z,h) in((20,16,9),(78,12,10),(8,20,9),(92,20,9),(60,8,9)): pine(I,x,z,h)
    for i in range(34):
        g=rng(('lily',i)); x,z=int(g.integers(18,82)),int(g.integers(18,52))
        if I.b[x,G,z]==ID['water'] and I.b[min(99,x+1),G,z]==ID['water']: I.quad((x,G+.93,z+1),(1,0,0),(0,0,-1),'lily',0,(0,0,16,16),0,0,(0,1,0)); (I.cross(x,G+.9,z,'f_pink',w=9,h=9) if i%3==0 else None)
    for i in range(60):
        g=rng(('reed',i)); a=g.random()*6.28; x,z=int(50+math.cos(a)*34.5),int(34+math.sin(a)*18)
        if I.ok(x,G,z) and I.b[x,G,z] in(ID['water'],ID['grass']) and I.get(x,G+1,z)==0 and z<57: I.cross(x,G+(1 if I.b[x,G,z]==ID['grass'] else .8),z,'reed',h=20)
    clearfor(I,[(-24,11),(-13,12),(-2,12),(10,12),(22,11)]); flora(I,.34,fd=.14); fluff(I,.8); ivy(I,50); ores(I,['rosequartz','topaz'],.004); put(I,S,'writing')
# ------------------------------------------------------------------ art
def art():
    G=32; I=Isl(104,96,96,'art'); S=Set()
    def hf(X,Z,e):
        h=np.zeros_like(X,float); 
        for (lo,hi,v) in((30,27,7),(23,20,6),(16,13,5)): h+=v*ss(lo,hi,Z+4*fbm(X/14,Z/14,6)+5*np.abs((X-52)/52)**2)
        return h*np.clip(e*6,0,1)*ss(4,14,X)*ss(100,90,X)+.9*fbm(X/11,Z/11,2)
    island(I,52,49,46,42,G,22,hf,seed=41,edge=.22)
    # five colours pour off the terraces into five pools
    C=['#ff6f94','#ffa04a','#ffd84f','#4fd8bd','#a585ff']; xs=[22,37,52,67,82]
    for c,x in zip(C,xs):
        t=tint(c)
        for dx in(-3,-2,-1,0,1,2,3):
            X=x+dx; prev=None
            for z in range(4,40):
                h=I.hm[X,z]
                if h<0: continue
                if h>G+3 and abs(dx)<=3: I.b[X,h,z]=ID['paint']; I.t[X,h,z]=t; I.noflora[X,z]=True
                h2_=I.hm[X,z+1]
                if h2_<h and h>G+3:
                    for y in range(max(G+1,h2_+1),h+1): I.b[X,y,z+1]=ID['paintfall']; I.t[X,y,z+1]=t
        for X in range(x-7,x+8):
            for Z in range(26,44):
                q=((X-x)/6.4)**2+((Z-34.5)/5.4)**2+.18*noise(X/3,Z/3,x)
                if q<1 and I.hm[X,Z]>=0 and I.hm[X,Z]<=G+3: I.b[X,G+1:G+4,Z]=np.where(I.b[X,G+1:G+4,Z]==ID['paintfall'],ID['paintfall'],0); I.b[X,G,Z]=ID['paint']; I.t[X,G,Z]=t; I.b[X,G-1,Z]=ID['white']; I.hm[X,Z]=G; I.noflora[X,Z]=True
                elif q<1.3 and I.hm[X,Z]==G+1: I.b[X,G+1,Z]=0; I.b[X,G,Z]=ID['grass']; I.t[X,G,Z]=GRASS[5]; I.hm[X,Z]=G
        # each pool runs on under the line and over the edge
        for Z in range(38,96):
            X=x+int(round(1.6*math.sin(Z*.16+x)))
            for d in(0,1,2):
                if I.ok(X+d,G,Z) and I.hm[X+d,Z]>=0 and not(44<Z<63 and 38<x<66): 
                    I.b[X+d,G+1:G+4,Z]=0; I.b[X+d,G,Z]=ID['paint']; I.t[X+d,G,Z]=t; I.hm[X+d,Z]=G; I.noflora[X+d,Z]=True
                    if I.ok(X+d,G,Z+1) and I.hm[X+d,Z+1]<0 and I.b[X+d,G,Z+1]==0:
                        for k in range(30): I.set(X+d,G-k,Z+1,'paintfall',t,soft=True)
    lay(I,'art')
    # rangoli of petals
    cx,cz,R=52,53,10.6; ring_=['fl_rose','fl_white','fl_mari','fl_pink','fl_white','fl_violet','fl_yellow','fl_rose','fl_white','fl_green','fl_pink','fl_mari']
    for x in range(38,67):
        for z in range(40,65):
            dx,dz=x+.5-cx,(z+.5-cz); d=math.hypot(dx,dz)
            if d<R+1.5 and I.hm[x,z]>=0: I.b[x,G+1:G+4,z]=0; I.b[x,G,z]=ID['pave']; I.b[x,G-1,z]=ID['dirt']; I.t[x,G,z]=0; I.hm[x,z]=G; I.noflora[x,z]=True
    n=4
    for a in range(-46,47):
        for b in range(-46,47):
            dx,dz=(a+.5)/n,(b+.5)/n; d=math.hypot(dx,dz)
            if d>R: continue
            t=math.atan2(dz,dx); w=1+.16*math.cos(8*t)+.05*math.cos(16*t); k=d/w; i=int(k*1.24); c=ring_[i%len(ring_)]
            if 2.2<k<3.4 and math.cos(8*t)<-.2: c='fl_green'
            if 5.2<k<6.4 and math.cos(16*t)>.3: c='fl_white'
            if 8.3<d and math.cos(24*t)>0: c='fl_mari'
            I.box(cx+a/n,G+1,cz+b/n,cx+(a+1)/n,G+1.08,cz+(b+1)/n,c,skip='yxXzZ',occ=False)
    for k in range(8): a=k/8*6.283+.39; x,z=cx+math.cos(a)*(R+.6),cz+math.sin(a)*(R+.6); I.box(x-.3,G+1,z-.3,x+.3,G+1.35,z+.3,'brick'); I.box(x-.1,G+1.35,z-.1,x+.1,G+1.7,z+.1,'glow',glow=3); I.lamp(x,G+1.6,z,'#ffb45a',3,.7)
    S.add('easel',easel(),(84,G+1,58),2.7,-.42,origin=(-53,0,-14)); S.add('brushA',brush('#ee4d5f','#ff8a97'),(14,G+16,54),4.0,0,origin=(-8,-50,-8)); S.add('brushB',brush('#35b5a7','#7fe0d2',96),(33,G+22,44),3.6,0,origin=(-8,-46,-8)); S.add('palette',palette_(),(24,G+3.2,58),3.4,.2,origin=(-32,0,-24)); S.add('tubeA',tube('#ffb03a'),(40,G+1,66),1.9,.4); S.add('tubeB',tube('#8a5fe0'),(70,G+1.2,63),1.8,-.5)
    halt(I,8,G,68,15,'ART','art')
    P2=lambda a,b,c:[tints(a,b,4),tints(b,c,4),tints(a,c,4)]
    V=P2('#f1e6ff','#dcc8ff','#c9b2fb'); M_=P2('#e6fff6','#c3f1e0','#a5e4d0'); K=P2('#fff2dc','#ffdcb0','#ffc98f'); 
    cherry(I,12,40,12,6.5,1,puffs=8); cherry(I,94,44,12,6.5,2,puffs=8,pal=V); cherry(I,30,17,9,5,3,pal=K); cherry(I,45,14,9,5,4,pal=V); cherry(I,60,15,9,5,5); cherry(I,75,18,9,5,6,pal=M_); cherry(I,14,22,9,5,7,pal=M_); cherry(I,92,24,9,5,8); cherry(I,6,62,7,4,11,pal=K)
    clearfor(I,[(-26,12),(-14,13),(0,13),(14,13),(26,12)]); flora(I,.30,fd=.22); fluff(I,.8); ivy(I,46); ores(I,['amethyst','topaz','cyanite','rosequartz'],.02); put(I,S,'art')
# ------------------------------------------------------------------ coding
def coding():
    G=30; I=Isl(100,84,88,'coding'); S=Set(); T=62.5
    def hf(X,Z,e):
        d=np.sqrt(((X-50)/40)**2+((Z-30)/27)**2); return 33*np.clip(1-d**2.4,0,1)**.62*(.93+.14*fbm(X/8,Z/8,4))*np.clip(e*9,0,1)
    island(I,50,45,45,38,G,22,hf,seed=51,edge=.18,rock_='deep',subn=2)
    # hollow it out: a geode, open towards us
    g=rng('geo')
    for x in range(I.W):
        for z in range(I.D):
            for y in range(G+1,G+31):
                q=((x-50)/32)**2+((y-G)/25.)**2+((z-38)/(20 if z<38 else 60))**2+.12*noise(x/6+y/9,z/6,7)
                if q<1: I.b[x,y,z]=0
                elif q<1.16 and I.b[x,y,z]: I.b[x,y,z]=ID[['amethyst','deep','obsidian','cyanite','amethyst','rosequartz','deep','deep'][int((noise(x/3.1+y/4,z/3.1,9)*.5+.5)*7.99)]]
            if ((x-50)/32)**2+((z-38)/(20 if z<38 else 60))**2<1 and I.hm[x,z]>=0: I.b[x,G,z]=ID['obsidian']; I.b[x,G-1,z]=ID['deep']; I.t[x,G,z]=0; I.hm[x,z]=G; I.noflora[x,z]=z<56
    # skylight
    for x in range(I.W):
        for z in range(I.D):
            if ((x-38)/5.5)**2+((z-30)/5)**2<1+.2*noise(x/2.,z/2.,1): I.b[x,G+18:,z]=0; I.hm[x,z]=G
    for x in range(I.W):
        for z in range(I.D):
            t=I.top(x,z)
            if t>G+3 and I.b[x,t,z] in(ID['deep'],ID['amethyst'],ID['cyanite'],ID['obsidian'],ID['rosequartz'],ID['dirt']): I.b[x,t,z]=ID['grass']; I.t[x,t,z]=GRASS[4]; I.hm[x,z]=t
    # circuits run across the floor and up the back wall
    def tr(p,hor,ver,node):
        for (x0,z0),(x1,z1) in zip(p,p[1:]):
            dx,dz=np.sign(x1-x0),np.sign(z1-z0); L=max(abs(x1-x0),abs(z1-z0))
            for k in range(L+1):
                X,Z=x0+dx*k,z0+dz*k
                if I.ok(X,G,Z) and I.hm[X,Z]==G: I.b[X,G,Z]=ID[node if k in(0,L) else hor if dx else ver]
    for i,p in enumerate((((22,52),(34,52),(34,40),(44,40),(44,28)),((80,54),(68,54),(68,42),(58,42),(58,28)),((26,46),(26,34),(36,34)),((76,48),(76,34),(64,34)),((40,56),(40,48),(50,48),(50,30)),((56,56),(56,50),(62,50),(62,38)),((30,58),(30,55),(46,55)),((54,58),(72,58)))): tr(p,*(('ch','cv','cnode') if i%2==0 else ('ch2','cv2','cnode2')))
    # the terminal
    sx0,sx1,sy,sz=31,70,G+8,26; I.b[sx0-2:sx1+2,G+1:sy+18,sz-1:46]=np.where(I.b[sx0-2:sx1+2,G+1:sy+18,sz-1:46]>0,0,0); I.fill(sx0-1,G+1,sz-3,sx1+1,sy+17,sz,'darkbrick'); I.fill(sx0,sy,sz,sx1,sy+16,sz+1,'obsidian'); 
    for x in range(sx0-1,sx1+1): I.box(x,sy+16,sz,x+1,sy+16.5,sz+1.5,'gold'); I.box(x,sy-.5,sz,x+1,sy,sz+1.5,'gold')
    for s in(sx0-1,sx1): I.box(s+(.5 if s<50 else 0),sy-.5,sz,s+(1 if s<50 else .5),sy+16.5,sz+1.5,'gold')
    def scr(s,x,y,px,tex):
        for q in s:
            gl=PXF[q]
            for r,row in enumerate(gl):
                k=0
                while k<len(row):
                    if row[k]=='#':
                        j=k
                        while j<len(row) and row[j]=='#': j+=1
                        I.box(x+k*px,y+(9-r)*px,sz+1,x+j*px,y+(10-r)*px,sz+1.12,tex,glow=3,occ=False); k=j
                    else: k+=1
            x+=(len(gl[0])+1)*px
        return x
    scr('for you',33,sy+10.6,.40,'glowpink'); scr('in india:',54,sy+10.6,.24,'glowblue') if False else None; scr('in range(8):',33,sy+6.1,.36,'glowblue'); scr('  talent += 1',33,sy+1.6,.36,'glow')
    for (x,z,h,n) in((20,40,6,'amethyst'),(22,36,9,'cyanite'),(19,34,5,'rosequartz'),(80,38,8,'cyanite'),(78,34,11,'amethyst'),(82,42,5,'rosequartz'),(26,30,7,'amethyst'),(74,30,6,'rosequartz'),(18,46,4,'cyanite'),(83,48,4,'amethyst')):
        y=G+1; 
        for k in range(h): w=1.5*(1-k/h)+.35; I.box(x+.5-w+(k*.12 if x<50 else -k*.12),y+k,z+.5-w,x+.5+w+(k*.12 if x<50 else -k*.12),y+k+1,z+.5+w,n,glow=1)
        I.lamp(x+.5,y+h*.6,z+1.5,{'amethyst':'#b98cff','cyanite':'#6fe0ff','rosequartz':'#ff9fd0'}[n],8,1.1)
    for (x,y,z,h,n) in((30,G+19,34,5,'amethyst'),(70,G+19,36,5,'cyanite')):
        for k in range(h): w=1.3*(1-k/h)+.3; I.box(x+.5-w,y-k-1,z+.5-w,x+.5+w,y-k,z+.5+w,n,glow=1)
        I.lamp(x+.5,y-h,z+.5,{'amethyst':'#b98cff','cyanite':'#6fe0ff','rosequartz':'#ff9fd0'}[n],8,.9)
    I.lamp(50,sy+8,sz+5,'#8fdcff',16,1.4); I.lamp(38,G+8,30,'#ffd9ea',12,1.2)
    lay(I,'coding',clear=8)
    # blocks that slide like sorted values
    for i in range(8): m=Micro(16,16,16,'val%d'%i); m.box(0,0,0,16,16,16,[PK2,TL2,GD,'#8a5fe0',PK,'#6fd6ff','#ff9a6a',WH][i]); m.box(3,3,15,13,13,16,WH); S.add('v%d'%i,m,(26+i*4,G+1,46),2.6)
    h,b,a,l=bot(); S.add('botB',b,(75,G+1,46),4.0,0,origin=(-13,9,-9)); S.add('botH',h,(75,G+1,46),4.0,0,origin=(-15,33,-11)); S.add('botAL',a,(75,G+1,46),4.0,0,origin=(12,8,-4)); S.add('botAR',a,(75,G+1,46),4.0,0,origin=(-20,8,-4)); S.add('botLL',l,(75,G+1,46),4.0,0,origin=(1,0,-6)); S.add('botLR',l,(75,G+1,46),4.0,0,origin=(-10,0,-6))
    # portals
    for x in(9,88):
        for q in range(-4,5):
            for y in range(G+1,G+12):
                r=math.hypot(q,max(0,y-G-5))
                if 3.6<r<5.2 or (abs(q)==4 and y<=G+5): 
                    for d in range(2): I.set(x+d,y,int(T)+q,'whitebrick')
                elif r<=3.6: 
                    for d in range(-3,5): 
                        if I.ok(x+d,y,int(T)+q) and I.b[x+d,y,int(T)+q] not in(0,): I.b[x+d,y,int(T)+q]=0
    halt(I,12,G,60,15,'CODING','coding')
    for (x,z,h,r,s) in((38,14,8,5,1),(56,16,9,5.5,2),(70,22,8,5,3),(24,24,8,4.6,4),(50,26,7,4.4,5),(90,54,7,4,7),(76,76,7,4.2,9)):
        if I.top(x,z)>0: cherry(I,x,z,h,r,s)
    clearfor(I,[(-24,11),(-13,12),(0,12),(12,12),(24,11)]); vines(I,38,30,9,.4,9); flora(I,.32,('f_violet','f_blue','f_pink','f_white'),.18); fluff(I,.8); ivy(I,40); ores(I,['amethyst','cyanite','rosequartz','glowviolet'],.03); put(I,S,'coding',sky=(.5,.56,.80))
if __name__=='__main__':
    import sys,time
    for n in (sys.argv[1:] or ['science','maths','writing','art','coding']): t=time.time(); globals()[n](); print(n,round(time.time()-t,1),'s')
    pass
