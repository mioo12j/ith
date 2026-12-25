"""Small islands for the inside pages. Each is one place on the line: post office, library, records room, end of the line..."""
from isl_b import *
from walk import certeasel,screen,coins
INKC='#1b2146'
def base(name,G=24,rx=25.5,rz=20,seed=1,edge=.2,hf=None,depth=17,cz=26,**k): I=Isl(60,74,52,'d_'+name); island(I,30,cz,rx,rz,G,depth,hf or (lambda X,Z,e:.7*fbm(X/9,Z/9,seed)*ss(24,12,Z)),seed=seed,edge=edge,**k); return I
def done(I,S,name,dens=.34,fd=.12,extra=None,**k): flora(I,dens,fd=fd); fluff(I,.85); ivy(I,34); ores(I,['amethyst','topaz','cyanite','rosequartz'],.006); put(I,S,'d_'+name,dict(G=I.gnd,**(extra or {})),rays=52,**k)
def flat(I,x0,z0,x1,z1,n='path',t=0):
    for x in range(x0,x1):
        for z in range(z0,z1):
            if I.hm[x,z]>=0: I.b[x,I.gnd+1:I.gnd+9,z]=0; I.b[x,I.gnd,z]=ID[n]; I.t[x,I.gnd,z]=t; I.hm[x,z]=I.gnd; I.noflora[x,z]=True
def walkway(I,pts,w=1.4,n='path',seed=3):
    for (a,b),(c,d) in zip(pts,pts[1:]):
        for q in np.linspace(0,1,int(math.hypot(c-a,d-b)*2)+2):
            x,z=a+(c-a)*q,b+(d-b)*q
            for X in range(int(x-w),int(x+w+1.5)):
                for Z in range(int(z-w),int(z+w+1.5)):
                    if 0<=X<I.W and 0<=Z<I.D and I.hm[X,Z]>=0 and math.hypot(X+.5-x,Z+.5-z)<w+.35*noise(X/2,Z/2,seed): I.b[X,I.hm[X,Z],Z]=ID[n]; I.t[X,I.hm[X,Z],Z]=0; I.noflora[X,Z]=True
def parcel(I,x,y,z,w,h,d,c='plank_birch',r='w_red'): I.box(x,y,z,x+w,y+h,z+d,c); I.box(x+w*.42,y-.0,z-.03,x+w*.58,y+h+.03,z+d+.03,r); I.box(x-.03,y,z+d*.42,x+w+.03,y+h+.03,z+d*.58,r)
def letterbox():
    m=Micro(24,42,24,'lbox'); m.cyl(1,12,12,10.4,0,4,INKC); m.cyl(1,12,12,9.4,4,29,'#d8364a'); m.cyl(1,12,12,10.8,29,32,'#a92338'); m.cyl(1,12,12,9.8,32,35,'#d8364a',7); m.cyl(1,12,12,7,35,38,'#d8364a',2.6); m.cyl(1,12,12,1.6,38,41,GD); m.box(6,24,19,18,26.4,24,INKC); m.box(5,23,20,19,24,23,'#a92338'); m.box(7,10,19,17,19,22.4,'#fffaf4'); mtext(m,'ITH',12,9.6,19,23.2,INKC,.8,'c'); return m
def letter():
    m=Micro(28,20,4,'letter'); m.box(0,0,0,28,20,3,'#fffaf4'); line(m,(1,19,3),(14,9,3),.8,'#e6b7c6'); line(m,(27,19,3),(14,9,3),.8,'#e6b7c6'); line(m,(1,1,3),(10,11,3),.6,'#efdde2'); line(m,(27,1,3),(18,11,3),.6,'#efdde2'); m.cyl(2,14,10,3,2,4,'#e0476f'); return m
def cherry_bits(I,L): [cherry(I,*q) for q in L]
def post():
    I=base('post',seed=5); S=Set(); G=I.gnd; Y=G+1; a,b,z0,z1=17,35,9,18; flat(I,15,8,38,24,'pave')
    I.fill(a,Y,z0,b,Y+7,z1,'plaster',tint('#ffeaf0')); I.box(a-.1,Y,z0-.1,b+.1,Y+1,z1+.12,'stonebrick')
    for x in(a,b-1): I.box(x-.08,Y,z1-1,x+1.08,Y+7,z1+.14,'red')
    I.box(a-.2,Y+6.7,z0-.2,b+.2,Y+7.1,z1+.2,'plank_painted'); top=gable(I,a,z0,b,z1,Y+7,'tinred',over=1,axis='x',end='plaster',ridge='plank_painted')
    I.box(a+2,Y+2,z1-.1,a+10,Y+5.4,z1+.12,'windowwarm',glow=2); I.box(a+1.6,Y+1.7,z1-.1,a+10.4,Y+2.1,z1+1.5,'plank_cherrywood')
    for x in range(a+1,a+11):
        for k in range(3): I.box(x,Y+6.3-k*.34,z1+k*.95,x+1,Y+6.6-k*.34,z1+(k+1)*.95,'w_red' if x%2 else 'w_white')
        I.box(x,Y+5.1,z1+2.72,x+1,Y+5.65,z1+2.86,'w_red' if x%2 else 'w_white')
    I.box(b-5.6,Y,z1-.05,b-2.2,Y+4.6,z1+.16,'plank_painted'); I.box(b-5.2,Y,z1+.05,b-2.6,Y+4.2,z1+.24,'plank_teak'); I.box(b-4.7,Y+2.2,z1+.2,b-3.1,Y+3.7,z1+.3,'windowwarm',glow=1); I.box(b-3.2,Y+1.6,z1+.2,b-2.95,Y+1.9,z1+.4,'gold')
    c=(a+b)/2; I.box(c-5.2,Y+7.6,z1+.4,c+5.2,Y+11,z1+1,'yellow',tint('#ffe27a')); I.box(c-5.4,Y+7.4,z1+.3,c+5.4,Y+7.6,z1+1.1,'charcoal'); I.box(c-5.4,Y+11,z1+.3,c+5.4,Y+11.2,z1+1.1,'charcoal'); text(I,'POST',c,Y+8,z1+1,.27,'charcoal',tint('#30323c'))
    parcel(I,a+2.4,Y+2.1,z1+.3,1.6,1,1); parcel(I,a+4.8,Y+2.1,z1+.3,1.1,1.4,.9,'plank_pine','w_blue'); parcel(I,a-4,Y,z1+1,3,2.2,2.6); parcel(I,a-3.6,Y+2.2,z1+1.3,2.1,1.5,1.9,'plank_pine','w_blue'); parcel(I,a-.6,Y,z1+2.4,2,1.5,1.8,'plank_oak','w_yellow')
    S.add('box',letterbox(),(43.5,Y,25),4.5,-.18); S.add('letter',letter(),(43.5,Y+10,28),2.1,0); I.noflora[38:50,20:31]=True
    walkway(I,[(32,23),(34,30),(30,37),(32,46)],1.6); lamppost(I,37.4,Y,20,4); lamppost(I,13,Y,26,4); bench(I,20,Y,22.4); fence(I,[(10,33),(22,33)])
    cherry(I,10,17,11,6.4,3,puffs=8); cherry(I,48,14,10,5.8,8,puffs=7); cherry(I,42,9,8,4.4,12); pine(I,38,8,10); bush(I,14,34,1.5,'leaf_cherry',PINKS[1]); bush(I,47,33,1.4); rock(I,25,G+1,42,1.2); string(I,(13.5,Y+4.4,26),(a,Y+6.6,z1),.8); done(I,S,'post')
def shelfcase(I,x,y,z,w,h,seed=0,dz=2):
    for i in range(w):
        for k in range(h): I.fill(x+i,y+k,z,x+i+1,y+k+1,z+1,['shelf','shelf2','shelf3'][(i*2+k+seed)%3])
    I.box(x-.35,y,z-.2,x,y+h+.35,z+1.3,'plank_painted'); I.box(x+w,y,z-.2,x+w+.35,y+h+.35,z+1.3,'plank_painted'); I.box(x-.35,y+h,z-.2,x+w+.35,y+h+.4,z+1.4,'plank_painted'); I.box(x-.35,y,z-.1,x+w+.35,y+.3,z+1.35,'plank_painted')
def library():
    I=base('library',seed=12); S=Set(); G=I.gnd; Y=G+1; flat(I,11,10,50,33,'plank_oak')
    for x,z,w,h,s in((12,16,5,7,0),(18,13,5,9,1),(24,11,6,11,2),(31,11,6,10,0),(38,13,5,8,1)): shelfcase(I,x,Y,z,w,h,s); [I.cross(x+q,Y+h+.4,z,['f_pink','f_white','f_mari','f_violet'][(q+s)%4],w=12,h=12) for q in range(0,w,2)]
    for k in range(20): I.box(27.4,Y+k*.55,12.4+(19-k)*.12,29.4,Y+k*.55+.14,12.6+(19-k)*.12,'plank_teak')
    for x in(27.2,29.4): [I.box(x,Y+k*.55,12.35+(19-k)*.12,x+.2,Y+k*.55+.56,12.65+(19-k)*.12,'plank_teak') for k in range(20)]
    B=book(); S.add('book',B,(30.5,Y+2.2,27),2.0,0); I.box(29.4,Y,25.8,31.6,Y+2.4,28,'plank_teak'); I.box(27.6,Y+2.2,25,33.4,Y+2.6,29,'plank_painted')
    I.box(14,Y,23,24,Y+.08,31,'w_red'); I.box(14.5,Y+.02,23.5,23.5,Y+.12,30.5,'w_pink'); I.box(15.4,Y,25,18.4,Y+.8,28,'w_blue'); I.box(19.6,Y,26.6,22.2,Y+.8,29.2,'w_yellow')
    for k,(x,z,t) in enumerate(((20.2,24.2,'w_green'),(20.1,24.1,'w_red'),(20.3,24.3,'w_blue'),(38.4,24.4,'w_red'),(38.2,24.2,'w_violet' if False else 'w_orange'),(38.5,24.5,'w_blue'),(38.3,24.2,'w_yellow'))): h=(k if k<3 else k-3)*.36; I.box(x,Y+.1+h,z,x+1.8,Y+.44+h,z+1.4,t); I.box(x+.06,Y+.17+h,z+1.4,x+1.74,Y+.38+h,z+1.45,'white')
    cherry(I,48,20,13,7.6,4,puffs=9); cherry(I,7,24,9,5,9); 
    for i,(x,y,z) in enumerate(((44,11,27),(41,9,23),(50,10,28),(16,12.4,20),(35,13.4,18))): I.box(x-.03,Y+y+1.2,z-.03,x+.03,Y+y+4,z+.03,'plank_teak'); I.lamp(x,Y+y,z,'#ffb87a',8,1.5)
    S.add('lant',lantern(),(44,Y+11,27),1.6); S.add('lant2',lantern('#ffd66e'),(41,Y+9,23),1.4)
    bulbs(I,(12,Y+7.6,17),(24,Y+11.6,12.6),1.4); bulbs(I,(43.4,Y+8.6,14),(37,Y+10.6,12.6),1.0); lamppost(I,10.4,Y,30,4); lamppost(I,48,Y,34,4); walkway(I,[(30,33),(28,40),(31,47)],1.5); bush(I,14,37,1.5); bush(I,44,38,1.5,'leaf_cherry',PINKS[1]); done(I,S,'library')
def lens():
    m=Micro(48,64,8,'lens'); m.cyl(2,24,42,20,1,7,GD,inner=16.4); m.cyl(2,24,42,16.6,3,5,'#bfe9ff'); m.glow('#bfe9ff',1); line(m,(24,22,4),(24,3,4),2.6,'#7a4a34'); m.box(20,20,1,28,24,7,GD); m.box(21,0,1,27,4,7,GD); [m.box(10+k*2.4,44+k*2.4,5,13+k*2.4,46+k*2.4,6,'#ffffff') for k in range(5)]; return m
def stamp():
    m=Micro(20,26,20,'stamp'); m.box(1,0,1,19,3,19,'#b8285f'); m.box(0,3,0,20,7,20,'#8a4a2f'); m.cyl(1,10,10,4,7,16,'#a5603c',2.6); m.ball(10,20,10,5.6,'#a5603c'); return m
def records():
    I=base('records',seed=31); S=Set(); G=I.gnd; Y=G+1; flat(I,12,9,50,30,'pave'); x0,x1=13,38
    I.fill(x0,Y,11,x1,Y+11,14,'plank_birch'); I.box(x0-.4,Y+11,10.7,x1+.4,Y+11.6,14.5,'plank_painted'); I.box(x0-.3,Y,10.8,x1+.3,Y+.6,14.3,'navy'); q=rng('drawer')
    for i in range(10):
        for k in range(6):
            x=x0+.35+i*2.45; y=Y+1+k*1.64; o=1.6 if (i,k) in((2,1),(7,3)) else .7 if q.random()<.12 else .14; I.box(x,y,14,x+2.2,y+1.4,14+o,['plank_painted','cream'][(i+k)%2]); I.box(x+.8,y+.55,14+o,x+1.4,y+.85,14+o+.14,'gold'); I.box(x+.55,y+1,14+o,x+1.65,y+1.25,14+o+.04,'w_white')
            if o>1: [I.box(x+.2,y+1.0,14+.2+j*.3,x+2.0,y+1.9+.1*(j%2),14+.28+j*.3,['w_white','w_pink','w_yellow'][j%3]) for j in range(4)]
    [I.cross(x0+j*3,Y+11.6,12,['f_pink','f_white','f_mari'][j%3],w=12,h=12) for j in range(9)]
    I.box(15,Y,21,27,Y+2.6,25,'plank_cherrywood'); I.box(14.6,Y+2.6,20.6,27.4,Y+3,25.4,'plank_painted'); I.box(15.6,Y+.6,25,26.4,Y+2.2,25.08,'navy'); [I.box(16+k*2.1,Y+1.1,25.08,17.2+k*2.1,Y+1.7,25.14,'gold') for k in range(5)]
    for k in range(7): I.box(22.4+(k%2)*.12,Y+3+k*.14,21.8,25.6+(k%2)*.12,Y+3.12+k*.14,24.2,['w_white','w_white','w_pink'][k%3])
    I.box(16.4,Y+3,21.8,20.2,Y+3.1,24.4,'w_white'); S.add('stamp',stamp(),(18.3,Y+3.4,23),2.0); S.add('cert',certeasel(),(42,Y,20),1.75,-.14,rays=36); S.add('lens',lens(),(40,Y+3,26),2.7,-.1)
    cherry(I,49,13,11,6.4,3,puffs=8); cherry(I,8,22,10,5.6,7); cherry(I,42,8,9,4.8,10); pine(I,35,7,10); lamppost(I,11.6,Y,27,4); lamppost(I,49,Y,30,4); bench(I,30,Y,28); walkway(I,[(29,30),(31,38),(28,47)],1.6); bush(I,15,35,1.5,'leaf_cherry',PINKS[1]); bush(I,45,36,1.4); done(I,S,'records')
def end():
    I=base('end',seed=44,rx=24,cz=25); S=Set(); G=I.gnd; Y=G+1; T=27.5; P=np.stack([np.arange(3,44,.5),np.full(82,G+1.32),np.full(82,T)],1); track_ground(I,[(p[0],p[2],p[1]) for p in P if I.hm[int(p[0]),27]>=0],G); rails(I,P,min(x for x in range(60) if I.hm[x,27]>=0),41)
    x=41; I.box(x,Y,T-2.4,x+1.6,Y+1,T+2.4,'plank_teak'); [I.box(x+.2,Y+1,T+s,x+1.2,Y+3,T+s+.7,'plank_teak') for s in(-2,1.3)]; I.box(x-.2,Y+1.8,T-2.7,x+.5,Y+3,T+2.7,'red'); [I.box(x-.25,Y+1.8,T+s,x+.52,Y+3,T+s+.8,'white') for s in(-2,-.4,1.2)]; I.box(x+.3,Y+3,T-.4,x+1.1,Y+3.9,T+.4,'lamp',glow=3); I.lamp(x+.7,Y+3.6,T,'#ff8a7a',9,2)
    I.box(45.8,Y,20.8,46.2,Y+8.4,21.2,'plank_teak')
    for k,(s,c,d) in enumerate((('HOME','yellow',-1),('EVENTS','pink',1),('STUDY','teal',-1))):
        y=Y+6.6-k*1.9; w=5.6; a=46-w+1 if d<0 else 45; I.box(a,y,21.2,a+w,y+1.5,21.6,c); I.box(a-.5 if d<0 else a+w,y+.35,21.2,a if d<0 else a+w+.5,y+1.15,21.6,c); text(I,s,a+w/2,y+.25,21.6,.105,'charcoal')
    lamppost(I,35,Y,20,4.4); lamppost(I,14,Y,20,4.4); bench(I,22,Y,20.4); I.fill(17,G+1,17,33,G+2,23,'pave') if False else None
    for (x,y,z,n) in((55,-4,24,'grass'),(56,-4,24,'dirt'),(54,-8,29,'stone'),(57,2,30,'grass'),(53,-12,22,'deep'),(56,-10,33,'stone'),(58,-2,20,'grass')): I.set(x,G+y,z,n,GRASS[5] if n=='grass' else 0)
    cherry(I,17,13,12,7,5,puffs=9); cherry(I,38,12,9,5.2,8); cherry(I,9,30,8,4.4,2); pine(I,27,9,12); pine(I,32,11,9); bush(I,40,37,1.5,'leaf_cherry',PINKS[1]); bush(I,20,36,1.4); rock(I,30,G+1,38,1.4)
    for x in(12,25,38): I.box(x+.3,Y,16.3,x+.7,Y+11,16.7,'plank_teak'); I.box(x-1.2,Y+9.8,16.4,x+2.2,Y+10.2,16.6,'plank_teak')
    [string(I,(a+.5+d,Y+10.1,16.5),(a+13.5+d,Y+10.1,16.5),.7,'charcoal',h=.06) for a in(12,25) for d in(-1.2,1.2)]; done(I,S,'end',.42,.10,sun=(-.5,.62,.6),suncol=(1.5,1.55,1.9),sky=(.55,.62,1.0))
def bus():
    m=Micro(72,36,28,'bus'); Yl,Dk='#ffc22e',INKC; m.box(2,5,1,62,31,27,Yl); m.box(62,5,1,70,18,27,Yl); m.box(3,31,2,61,33,26,'#ffe28a'); m.box(2,12,0,70,14,28,Dk); m.box(2,8,0,66,9,28,Dk)
    for k in range(6): m.box(6+k*8.6,18,0,12.4+k*8.6,27,28,'#bfe9ff')
    m.box(58,17,3,63,27,25,'#bfe9ff'); m.box(69,7,4,72,11,9,'#fff3c4'); m.box(69,7,19,72,11,24,'#fff3c4'); m.box(1,3,2,71,5,26,'#8b93b8'); m.box(4,33,8,20,36,20,'#b8285f'); m.box(24,33,6,44,35,22,'#8a5a3a')
    for x in(14,54): m.cyl(2,x,5,6,0,28,Dk); m.cyl(2,x,5,2.6,0,28,'#e8e3ee')
    m.glow('#fff3c4',3); mtext(m,'ITH',32,13.2,27,28,Dk,.0001,'c') if False else None; return m
def school():
    I=base('school',seed=52,rx=27,rz=21); S=Set(); G=I.gnd; Y=G+1; flat(I,9,8,52,35,'pave'); 
    for (x0,x1,z,h,w) in((10,24,17,9,'#ffe6d8'),(36,50,17,9,'#ffe6d8'),(22,38,19,13,'#fff1e6')): facade(I,x0,x1,z,Y,h,w,'pink',int(x0),'windowwarm'); gable(I,x0,z-5,x1,z,Y+h,'tinred' if h<12 else 'rooftile',over=1,axis='x',end='plaster',ridge='plank_painted')
    I.box(27.4,Y,19,32.6,Y+5.4,19.5,'white'); I.box(28,Y,19.4,32,Y+4.8,19.7,'plank_teak'); I.box(29.9,Y,19.7,30.1,Y+4.8,19.75,'charcoal'); I.box(28.4,Y+3,19.7,29.6,Y+4.4,19.76,'windowwarm',glow=1); I.box(30.4,Y+3,19.7,31.6,Y+4.4,19.76,'windowwarm',glow=1); [I.box(27-k*.6,Y,19.6+k*.8,33+k*.6,Y+.8-k*.28,20.4+k*.8,'stonebrick') for k in range(3)]
    I.fill(27,Y+13,14,33,Y+20,18,'plaster',tint('#fff1e6')); gable(I,27,14,33,18,Y+20,'tinred',over=1,axis='z',end='plaster',ridge='plank_painted'); I.box(28.2,Y+15,18,31.8,Y+18.6,18.2,'navy'); I.box(28.5,Y+15.3,18.15,31.5,Y+18.3,18.3,'white',glow=1); I.box(29.9,Y+16.7,18.3,30.1,Y+18,18.36,'navy'); I.box(29.9,Y+16.7,18.3,31,Y+16.9,18.36,'navy')
    I.box(23.4,Y+8.8,19.2,36.6,Y+10.9,19.6,'yellow',tint('#ffe27a')); text(I,'SCHOOL',30,Y+9.1,19.6,.15,'charcoal',tint('#30323c'))
    S.add('bus',bus(),(17,Y,31.5),2.8,-.06); I.noflora[8:27,27:37]=True
    for x in range(38,50): 
        for z in range(24,34): I.b[x,G,z]=ID['pave']; I.t[x,G,z]=tint('#ffd9e2') if (x+z)%2 else 0
    for (x,z,n) in((40,26,'1'),(40,28.6,'2'),(42.6,28.6,'3'),(40,31.2,'4')): pass
    I.box(47,Y,24,47.4,Y+7,24.4,'charcoal'); I.box(45.4,Y+5.6,24.3,49,Y+8.4,24.6,'white'); I.box(46.4,Y+6,24.6,48,Y+7.2,24.65,'red'); I.box(46.6,Y+5.7,24.6,47.8,Y+5.9,25.8,'red')
    walkway(I,[(30,22),(30,34),(33,47)],2.0,'path'); cherry(I,7,24,10,5.6,3); cherry(I,53,22,11,6,6,puffs=8); cherry(I,40,40,7,3.8,11); lamppost(I,26,Y,25,4); lamppost(I,33.4,Y,25,4); bench(I,36,Y,36); string(I,(26.5,Y+4.4,25.5),(34,Y+4.4,25.5),.7); string(I,(26.5,Y+4.4,25.5),(13,Y+7.6,18.6),1); string(I,(34,Y+4.4,25.5),(47,Y+7.6,18.6),1); fence(I,[(12,40),(24,40)]); bush(I,18,42,1.4,'leaf_cherry',PINKS[1]); done(I,S,'school')
def cup():
    m=Micro(56,58,30,'cup'); c=28; m.box(12,0,4,44,8,26,INKC); m.box(15,8,6,41,12,24,'#2b3a78'); m.box(19,3,26,37,6,27,GD); m.cyl(1,c,15,6,12,15,GD); m.cyl(1,c,15,2.8,15,25,GD); m.cyl(1,c,15,5,22,24,'#ffe28a'); m.cyl(1,c,15,5,25,33,GD,12); m.cyl(1,c,15,12,33,52,GD,13.4); m.cyl(1,c,15,14,51,54,'#ffe28a'); m.cyl(1,c,15,11.6,47,55,None); 
    for x in(11,45): m.cyl(2,x,42,9,12,17,GD,inner=5.6)
    m.cyl(1,c,15,11.8,36,51,GD); m.cyl(1,c,15,11.4,50,56,'#8a5a16'); 
    for dx,dy in((0,5),(0,4),(-5,1.4),(-4,1.4),(5,1.4),(4,1.4),(-3,-4),(3,-4),(0,1),(1,1),(-1,1),(0,0),(0,2),(-2,1),(2,1),(-1,-1),(1,-1),(-2,-2.4),(2,-2.4),(0,3)): m.box(c+dx-.9,42+dy-.9,26,c+dx+.9,42+dy+.9,29,'#fffaf0')
    return m
def balloon(c): m=Micro(16,34,16,'ball'+c); m.sup(8,25,8,7,8,7,c,2.2); m.box(7,15,7,9,18,9,c); m.box(7.4,0,7.4,8.4,16,8.4,'#cbb8c4'); m.box(4,27,13,6,30,15,'#ffffff'); return m
def podium():
    I=base('podium',seed=63); S=Set(); G=I.gnd; Y=G+1; flat(I,13,12,47,32,'pave')
    I.fill(13,Y,13,47,Y+1,27,'marblebrick'); [I.box(x,Y+.7,27,x+1,Y+1,27.25,'gold') for x in range(13,47)]; Y1=Y+1
    for (x,h,t) in((17,3,'cream'),(25.5,5.4,'white'),(34,2,'cream')): I.box(x,Y1,16,x+9,Y1+h,24,t); I.box(x-.1,Y1+h-.5,15.9,x+9.1,Y1+h,24.1,'gold'); I.box(x+.5,Y1+.4,24,x+8.5,Y1+h-.9,24.06,'navy')
    text(I,'1',30,Y1+.7,24.1,.34,'gold'); text(I,'2',21.5,Y1+.35,24.1,.18,'gold'); text(I,'3',38.5,Y1+.32,24.1,.095,'gold'); S.add('cup',cup(),(30,Y1+5.4,20),2.9)
    for k in range(64):                                             # an arch of blossom behind
        a=math.pi*k/63; x=30-math.cos(a)*17; y=Y+3+math.sin(a)*17
        for dx in(0,1):
            for dy in(0,1):
                for dz in(0,1): I.set(x+dx,y+dy,12+dz,'leaf_cherry',int(PINKS[(k+dx)%3][(k*7+dy)%6]))
    for x in(13,46): I.fill(x,Y,12,x+1,Y+4,13,'plank_painted')
    for i,(x,z,y,c) in enumerate(((11,24,3,0),(9,22,5,1),(12.6,21,6.4,2),(49,24,3.4,1),(51,22,5.6,2),(47.6,20.6,7,0))): pass
    S.add('bal0',balloon('#ff7fa5'),(10,Y+2,25),2.6); S.add('bal1',balloon('#f3b73c'),(12.5,Y+3.4,22),2.4); S.add('bal2',balloon('#35b5a7'),(50,Y+2.4,25),2.6)
    cherry(I,7,17,11,6,4,puffs=8); cherry(I,53,17,11,6,7,puffs=8); walkway(I,[(30,31),(30,40),(28,48)],2.0); lamppost(I,16,Y,34,4); lamppost(I,43,Y,34,4); [string(I,(16.5,Y+4.4,34.5),(43.5,Y+4.4,34.5),1.2)]; bush(I,20,39,1.5); bush(I,41,39,1.5,'leaf_cherry',PINKS[1]); done(I,S,'podium')
def gear(r,n,c):
    m=Micro(2*r+8,2*r+8,6,'gear%d'%r); q=r+4; m.cyl(2,q,q,r,1,5,c,inner=r*.30); 
    for k in range(n): a=k/n*2*math.pi; [m.box(q+math.cos(a)*(r+d)-1.7,q+math.sin(a)*(r+d)-1.7,1,q+math.cos(a)*(r+d)+1.7,q+math.sin(a)*(r+d)+1.7,5,c) for d in(0,1.4,2.6)]
    for k in range(5): a=k/5*2*math.pi+.3; m.cyl(2,q+math.cos(a)*r*.62,q+math.sin(a)*r*.62,r*.17,0,6,None)
    return m
def workshop():
    I=base('workshop',seed=71); S=Set(); G=I.gnd; Y=G+1; flat(I,11,9,49,33,'plank_pine'); a,b,z0,z1=13,41,10,24
    I.fill(a,Y,z0,b,Y+10,z0+1,'plank_bluewood'); [I.fill(x,Y,z0+1,x+1,Y+10,z1,'plank_bluewood') for x in(a,)]
    for x in(a,b-1): I.fill(x,Y,z1-1,x+1,Y+10,z1,'plank_painted')
    for k in range(9): I.box(a-1,Y+13-k*.42,z0-1+k*1.95,b+1,Y+13.5-k*.42,z0-1+(k+1)*1.95,'tinblue' if k%2 else 'tingreen' if False else 'tinblue')
    for x in np.arange(a-1,b+1,1): I.box(x+.08,Y+8.9,z1+1.55,x+.92,Y+9.6,z1+1.75,'plank_painted')
    I.box(a+4,Y+4.4,z0+1,a+13,Y+9,z0+1.2,'windowwarm',glow=1); [I.box(a+4+k*3,Y+4.2,z0+1,a+4.3+k*3,Y+9.2,z0+1.35,'plank_painted') for k in range(4)]
    S.add('gear1',gear(16,12,'#f3b73c'),(b-7,Y+6.6,z0+1.6),4.0,origin=(-20,-20,0)); S.add('gear2',gear(10,8,'#ff9fc0'),(b-13.2,Y+4,z0+1.6),4.0,origin=(-14,-14,0)); S.add('gear3',gear(7,6,'#35b5a7'),(b-2.6,Y+3,z0+1.6),4.0,origin=(-11,-11,0))
    I.box(a+2,Y+2.4,14,a+16,Y+2.9,18,'plank_cherrywood'); [I.box(x,Y,z,x+.5,Y+2.4,z+.5,'plank_teak') for x in(a+2.2,a+15.2) for z in(14.2,17.2)]; I.box(a+2.4,Y+.8,14.4,a+15.6,Y+1,17.6,'plank_oak'); screen(I,a+3.4,Y+2.9,15.4); screen(I,a+6.4,Y+2.9,15.2,'glowpink'); I.lamp(a+5.6,Y+4,17.6,'#8fd8ff',6,1.2)
    for k,c in enumerate(('w_red','w_yellow','w_blue','w_green')): I.box(a+9.6+k*1.3,Y+2.9,15.6,a+10.5+k*1.3,Y+3.7,16.5,'palegrey'); I.box(a+9.7+k*1.3,Y+3.7,15.7,a+10.4+k*1.3,Y+3.78,16.4,c); I.box(a+9.6+k*1.3,Y+3.1,16.5,a+10.5+k*1.3,Y+3.45,16.52,c)
    h,bd,ar,lg=bot(); S.add('botB',bd,(b-5,Y+1.9,29),2.5); S.add('botH',h,(b-5,Y+5.6,29),2.5); S.add('botL',lg,(b-6.1,Y,29.2),2.5); S.add('botR',lg,(b-3.9,Y,29.2),2.5); I.box(b-9,Y,27,b-1,Y+.3,32,'palegrey')
    parcel(I,43,Y,20,3.2,2.6,3,'plank_birch','w_blue'); parcel(I,43.4,Y+2.6,20.3,2.4,1.9,2.2,'plank_oak','w_red'); parcel(I,46.8,Y,22,2.2,1.7,2,'plank_pine','w_yellow'); bulbs(I,(a+1,Y+9.4,z1-1),(b-1,Y+9.4,z1-1),1.2)
    cherry(I,7,22,11,6,5,puffs=8); cherry(I,50,13,12,6.6,2,puffs=8); walkway(I,[(28,32),(30,40),(27,48)],1.8); lamppost(I,11,Y,33,4); bush(I,17,38,1.4,'leaf_cherry',PINKS[1]); bush(I,44,36,1.5); rock(I,37,G+1,41,1.2); done(I,S,'workshop')
def arm(): m=Micro(34,8,4,'arm'); m.box(0,1,0,34,7,3,'#e0384f'); m.box(26,1,0,30,7,3.6,'#ffffff'); m.box(0,0,0,5,8,4,INKC); return m
def gatearm(): m=Micro(120,6,5,'gate'); [m.box(k*10,1,1,(k+1)*10,5,4,'#e0384f' if k%2 else '#ffffff') for k in range(12)]; m.box(0,0,0,8,6,5,INKC); return m
def signal():
    I=base('signal',seed=81,rx=26.5); S=Set(); G=I.gnd; Y=G+1; T=30.5; xs=[x for x in range(60) if I.hm[x,30]>=0]; P=np.stack([np.arange(0,60,.5),np.full(120,G+1.32),np.full(120,T)],1); track_ground(I,[(p[0],p[2],p[1]) for p in P if I.hm[min(59,int(p[0])),30]>=0],G); rails(I,P,min(xs),max(xs)+1)
    a,b,z0,z1=14,28,11,20; I.fill(a,Y,z0,b,Y+7,z1,'brick' if 'brick' in ID else 'redbrick'); I.box(a-.1,Y+6.7,z0-.1,b+.1,Y+7.1,z1+.1,'plank_painted'); I.fill(a,Y+7,z0,b,Y+12,z1,'plank_painted')
    I.box(a+.5,Y+8.2,z1-.1,b-.5,Y+11.2,z1+.12,'windowwarm',glow=2); I.box(b-.1,Y+8.2,z0+1,b+.12,Y+11.2,z1-1,'windowwarm',glow=2); [I.box(x,Y+8,z1,x+.22,Y+11.4,z1+.25,'plank_painted') for x in np.arange(a+2.6,b-.5,2.2)]
    gable(I,a,z0,b,z1,Y+12,'roofslate',over=1,axis='x',end='plank_painted',ridge='plank_painted'); I.lamp((a+b)/2,Y+9.6,z1+2,'#ffcf8a',9,1.6); I.box(a+1,Y+1.5,z1,a+4.5,Y+4.6,z1+.14,'plank_painted'); I.box(a+1.3,Y+1.8,z1+.1,a+4.2,Y+4.3,z1+.2,'windowblue',glow=1); I.box(b-6,Y,z1,b-3,Y+4.8,z1+.16,'plank_teak')
    for k in range(14): I.box(b+.2,Y+7-k*.5-.5,z0+1.2+k*.8,b+2.6,Y+7-k*.5,z0+2+k*.8,'plank_oak')
    for (x,z,h) in((36,24,13),(41,24.5,10)): I.box(x,Y,z,x+.6,Y+h,z+.6,'white'); I.box(x-.2,Y,z-.2,x+.8,Y+1.2,z+.8,'charcoal'); I.box(x-.1,Y+h,z-.1,x+.7,Y+h+.8,z+.7,'red'); [I.box(x+.1,Y+q*1.1,z+.6,x+.5,Y+q*1.1+.12,z+.8,'charcoal') for q in range(1,int(h/1.1))]
    S.add('arm1',arm(),(36.3,Y+11.4,24.8),3.0,origin=(-2,-4,0)); S.add('arm2',arm(),(41.3,Y+8.6,25.3),2.6,origin=(-2,-4,0)); [I.box(x,Y+y,z,x+.7,Y+y+.7,z+.3,g,glow=3) for x,y,z,g in((35,11,24.6,'glow'),(40.1,8.3,25.1,'glowblue'))]
    for z in(25.6,34.6): I.box(47,Y,z,47.8,Y+3,z+.8,'white'); I.box(46.9,Y+3,z-.1,47.9,Y+3.3,z+.9,'red')
    S.add('gate',gatearm(),(47.4,Y+2.4,35.4),1.6,math.pi,origin=(-4,-3,0)); I.noflora[31:49,33:39]=True
    for x in range(37,45):
        for z in list(range(18,28))+list(range(34,48)): 
            if I.hm[x,z]>=0 and x<44 and x>37: I.b[x,I.hm[x,z],z]=ID['path']; I.noflora[x,z]=True
    cherry(I,50,16,11,6.2,3,puffs=8); cherry(I,7,20,10,5.4,6); pine(I,32,9,12); pine(I,37,10,10); pine(I,43,11,11); lamppost(I,11,Y,25,4); bush(I,17,38,1.5,'leaf_cherry',PINKS[1]); bush(I,28,40,1.4); fence(I,[(10,36),(24,36)]); done(I,S,'signal')
def camp():
    I=base('camp',seed=93); S=Set(); G=I.gnd; Y=G+1; cx,cz=30,28; flat(I,24,22,37,35,'path')
    for k in range(12): a=k/12*2*math.pi; I.box(cx+math.cos(a)*2.4-.5,Y,cz+math.sin(a)*2.4-.5,cx+math.cos(a)*2.4+.5,Y+.7+.2*(k%2),cz+math.sin(a)*2.4+.5,['stone','cobble','slate'][k%3])
    for a in range(5): t=a/5*math.pi; I.box(cx-1.6*abs(math.cos(t))-.3,Y+a*.12,cz-1.6*abs(math.sin(t))-.3,cx+1.6*abs(math.cos(t))+.3,Y+.5+a*.12,cz+1.6*abs(math.sin(t))+.3,'log_oak')
    I.box(cx-.8,Y+.5,cz-.8,cx+.8,Y+1.0,cz+.8,'glow',glow=3); I.lamp(cx,Y+3,cz,'#ff9a4a',17,3.4)
    def log(x0,z0,x1,z1): I.box(x0,Y,z0,x1,Y+1.1,z1,'log_oak')
    log(19,24,20.4,31); log(39.6,24,41,31); log(25.5,20,34.5,21.4)
    gable(I,8,9,19,19,Y,'w_pink',over=0,axis='z',end='w_white'); I.box(12.2,Y,19,14.8,Y+4,19.1,'charcoal',tint('#5a2f4a')); I.box(11.9,Y,19.05,12.3,Y+4.4,19.3,'w_yellow'); I.box(14.7,Y,19.05,15.1,Y+4.4,19.3,'w_yellow'); I.noflora[7:20,8:21]=True
    gable(I,42,11,50,19,Y,'w_blue',over=0,axis='z',end='w_white'); I.box(45,Y,19,47,Y+3,19.1,'charcoal',tint('#2a2f5a')); I.noflora[41:51,10:21]=True
    cherry(I,31,12,14,8.4,3,puffs=10); cherry(I,8,28,9,5,7); cherry(I,52,28,9,5,9); S.add('lant',lantern(),(24,Y+9,18),1.6); S.add('lant2',lantern('#ffd66e'),(37,Y+10,18),1.6); [I.lamp(x,Y+9.4,18,'#ffb87a',8,1.4) for x in(24,37)]
    bulbs(I,(13.5,Y+7.8,19),(25,Y+12,16),1.6); bulbs(I,(46,Y+6,19),(37,Y+12,16),1.6); parcel(I,21.4,Y,34,1.8,1.4,1.6); I.box(37.4,Y,34,39,Y+1.4,35.6,'plank_teak'); I.box(37.6,Y+1.4,34.2,38.8,Y+1.5,35.4,'gold'); walkway(I,[(30,35),(32,42),(29,49)],1.5); bush(I,16,39,1.4,'leaf_cherry',PINKS[1]); bush(I,46,37,1.5); rock(I,24,G+1,41,1.2); done(I,S,'camp',.42,.12,sun=(-.6,.40,.62),suncol=(1.7,1.25,1.35),sky=(.62,.56,.98))
def garden():
    I=base('garden',seed=102,rx=27,rz=21.5); S=Set(); G=I.gnd; Y=G+1
    for x in range(60):
        for z in range(52):
            d=((x-32)/14.5)**2+((z-29)/8.2)**2+.22*noise(x/4,z/4,5)
            if d<1 and I.hm[x,z]>=0: I.b[x,G:G+6,z]=0; I.b[x,G,z]=ID['water']; I.t[x,G,z]=tint('#c8f4ee'); I.b[x,G-1,z]=ID['sand']; I.hm[x,z]=G; I.noflora[x,z]=True
            elif d<1.22 and I.hm[x,z]>=0 and (x*5+z*3)%4==0: rock(I,x,G+1,z,.8)
    for i in range(34):                                             # the red bridge
        x=15+i; u=i/33; y=Y+.2+math.sin(u*math.pi)*4.4; y2=Y+.2+math.sin((i+1)/33*math.pi)*4.4 if i<33 else y; I.box(x,y,26,x+1,y+.45,32,'plank_teak',tint('#ffc9b8')); I.box(x,y-.5,26,x+1,y+.1,26.5,'red'); I.box(x,y-.5,31.5,x+1,y+.1,32,'red')
        for z in(26,31.6): I.box(x,y+1.9,z,x+1,y+2.25,z+.4,'red'); (I.box(x+.3,y+.4,z,x+.7,y+2.6 if i%8==0 else y+2,z+.4,'red') if i%4==0 else None); (I.box(x+.2,y+2.6,z-.1,x+.8,y+2.9,z+.5,'gold') if i%8==0 else None)
    I.noflora[13:50,25:33]=True
    chhatri(I,40,Y,11,3,'white','pink'); flat(I,38,9,50,19,'pave'); chhatri(I,40,Y,11,3,'white','pink')
    for (x,z) in((12,33),(50,33)): I.box(x-.6,Y,z-.6,x+.6,Y+.5,z+.6,'stonebrick'); I.box(x-.25,Y+.5,z-.25,x+.25,Y+2.2,z+.25,'stone'); I.box(x-.7,Y+2.2,z-.7,x+.7,Y+2.5,z+.7,'stonebrick'); I.box(x-.45,Y+2.5,z-.45,x+.45,Y+3.4,z+.45,'lamp',glow=3); I.box(x-.9,Y+3.4,z-.9,x+.9,Y+3.7,z+.9,'slate'); I.box(x-.5,Y+3.7,z-.5,x+.5,Y+4.1,z+.5,'slate'); I.lamp(x,Y+3,z,'#ffcf8a',7,1.6)
    for i in range(16):
        q=rng(('g',i)); x,z=int(q.integers(20,45)),int(q.integers(33,37))
        if I.b[x,G,z]==ID['water']: I.quad((x,G+.94,z+1),(1,0,0),(0,0,-1),'lily',0,(0,0,16,16),0,0,(0,1,0)); (I.cross(x,G+.9,z,'f_pink',w=11,h=11) if i%2 else None)
    cherry(I,13,15,13,7.8,3,puffs=10); cherry(I,30,11,11,6.4,6,puffs=8); cherry(I,53,20,9,5,8); cherry(I,8,30,8,4.4,10); walkway(I,[(14,30),(9,37),(16,44)],1.5); walkway(I,[(49,30),(46,40)],1.5); bush(I,24,42,1.5,'leaf_cherry',PINKS[1]); bush(I,40,42,1.5); bench(I,20,Y,20); done(I,S,'garden',.40,.18)
def slip(c,ln='#d9b9c4'): m=Micro(10,32,2,'slip'+c); m.box(0,0,0,10,20,1.4,c); m.box(4.4,18,-.2,5.6,32,1.8,'#b8285f'); [m.box(2+k*2.4,3,1.2,2.9+k*2.4,15-(k*5)%4,1.6,ln) for k in range(3)]; return m
def wish():
    """one very old cherry tree on a hill, for people to hang their words on"""
    I=base('wish',seed=117,rx=25.5,rz=19.5,hf=lambda X,Z,e:3.4*np.exp(-(((X-30)/10.5)**2+((Z-20)/8.5)**2)*1.1)+.5*fbm(X/9,Z/9,7)*ss(24,12,Z)); S=Set(); G=I.gnd; Y=G+1; g=I.top(30,20)+1
    for a in range(8): t=a/8*2*math.pi+.3; r=4.6+(a*37%10)*.2; x,z=30+math.cos(t)*r,20+math.sin(t)*r*.9; limb(I,(30,g+1.6,20),(x,I.top(int(x),int(z))+.2,z),'log_cherry',1.3)
    limb(I,(30,g-1,20),(28.6,g+6,20.4),'log_cherry',2.9); limb(I,(28.6,g+6,20.4),(31,g+12,19.4),'log_cherry',2.5)
    for (q,e) in (((29,g+7,20.4),(17,g+12,23)),((30,g+8,20),(43.6,g+12.4,24)),((30.4,g+10,19.6),(22,g+17,16)),((31,g+11,19.4),(39,g+18,16)),((30,g+9,20.4),(30,g+13,27.4)),((31,g+12,19.4),(31,g+20,18)),((43,g+12,24),(48,g+14,25)),((18,g+12,23),(13,g+13.4,24))): limb(I,q,e,'log_cherry',1.5)
    for i,(x,y,z,r,ry,c) in enumerate(((31,g+21,18,7.6,4.6,0),(22,g+18,16,6.8,4.0,1),(39.6,g+19,16,6.8,4.0,0),(15,g+14.6,22.6,6.0,3.4,1),(46,g+15,24,6.0,3.4,2),(30,g+15.4,27,5.6,2.9,1),(23,g+15.2,24.6,4.8,2.6,2),(37.4,g+15.8,24,5.0,2.7,0),(26,g+22,14,5.2,3.2,2),(35.6,g+22.6,13.6,5,3.1,1),(10.6,g+12.8,21,3.6,2.2,2),(50.4,g+13.4,23.6,3.5,2.1,0))): blob(I,x,y,z,r,ry,r*.94,'leaf_cherry',PINKS[c],i+70,flat=.5)
    q=rng('hang')
    for _ in range(620):                                            # long strands of blossom
        x,z=int(q.integers(6,55)),int(q.integers(12,33)); col=np.nonzero(I.b[x,:,z]==ID['leaf_cherry'])[0]
        if len(col) and col[0]>g+7: [I.set(x,int(col[0])-k,z,'leaf_cherry',int(PINKS[2][k%6])) for k in range(1,int(q.integers(2,5)))]
    carpet(I,30,24,15); carpet(I,30,24,9)
    for k,c in enumerate(('w_red','w_yellow','w_red','w_white','w_red')): y=g+3+k*.62; I.box(26.1,y,17.1,32.2+(k%2)*.1,y+.3,23.4,c)       # threads wound round the trunk
    tags=[]
    for x,z,_ in sorted(((x,z,(x*7919+z*104729)%997-(z>24)*600-(z>27)*300) for x in range(7,55) for z in range(17,34)),key=lambda t:t[2]):
        col=np.nonzero(I.b[x,:,z]==ID['leaf_cherry'])[0]
        if not len(col) or col[0]<g+8: continue
        y=int(col[0]); 
        if I.b[x,y-6:y,z].any() or any(math.hypot(x-a,(z-c)*.5)<2.7 for a,b,c in tags) or abs(x-43)<2.4 and z>22: continue
        tags.append((x,y,z))
    tags=[(round(a+.5,2),round(b-G-1+.2,2),round(c+.5,2)) for a,b,c in tags[:30]]
    for k,(c,l) in enumerate((('#fffaf4','#d9b9c4'),('#ff9fc0','#d9668f'),('#ffd66e','#c8922e'),('#9fe3d6','#3f9c8c'),('#cdbcff','#8a6fd8'))): S.add('slip%d'%k,slip(c,l),(30,Y+14,26),1.5,origin=(-5,-32,-1))
    I.box(38,Y,33,46,Y+.3,33.4,'plank_teak'); I.box(37.4,Y+2.4,31.6,46.6,Y+2.9,36.4,'plank_cherrywood'); [I.box(x,Y-1,z,x+.6,Y+2.4,z+.6,'plank_teak') for x in(37.9,45.5) for z in(32,35.4)]; I.noflora[35:49,29:39]=True
    for k,(x,z,c) in enumerate(((38.4,32.6,'w_white'),(39.2,33.2,'w_pink'),(42.8,33.8,'w_yellow'))): I.box(x,Y+2.9+k*.02,z,x+1.9,Y+3+k*.02,z+2.6,c)
    I.box(45,Y+2.9,32.4,46,Y+4,33.4,'navy'); S.add('quill',quill(),(45.5,Y+3.6,33),1.0,0,origin=(-8,0,-4)); lamppost(I,48,I.top(48,31)+1,31,4)
    for k in range(17): u=k/16; I.box(17.2+u*7.2,Y+.2+u*11.4,26.8-u*3.8,20.2+u*7.2,Y+.55+u*11.4,27.3-u*3.8,'plank_oak')
    for d in(0,2.7): [I.box(17.1+u*7.2+d,Y+u*12.4,26.9-u*4.1,17.55+u*7.2+d,Y+.6+u*12.4,27.5-u*4.1,'plank_teak') for u in np.linspace(0,1,34)]
    I.noflora[15:23,24:31]=True; S.add('lant',lantern(),(12,Y+11,26),1.8,origin=(-7,-20,-7)); S.add('lant2',lantern('#ffd66e'),(36,Y+12,30),1.7,origin=(-7,-20,-7))
    walkway(I,[(30,28),(33,37),(27,47)],1.7); walkway(I,[(33,37),(42,38)],1.2); bench(I,10,I.top(12,33)+1,33); bush(I,20,40,1.5,'leaf_cherry',PINKS[1]); bush(I,48,38,1.3); rock(I,24,I.top(24,43)+1,43,1.2); pine(I,8,16,9); pine(I,51,14,10); fence(I,[(8,38),(17,42)]); done(I,S,'wish',.42,.17,extra=dict(tags=tags))
def dutch(I,x0,x1,z,Y,h,wall,t,trim,k=0,dz=8,win='windowwarm',shop=False):
    """a tall house with a stepped gable"""
    w=x1-x0; c=(x0+x1)/2; T=t if isinstance(t,int) else tint(t); I.fill(x0,Y,z-dz,x1,Y+h,z,wall,T); I.box(x0-.12,Y,z-.02,x1+.12,Y+.8,z+.22,'stonebrick'); gable(I,x0,z-dz,x1,z-1,Y+h,'rooftile',over=0,axis='z'); n=int(w//2)
    for q in range(n): I.box(x0+q,Y+h+q*1.25,z-1,x1-q,Y+h+(q+1)*1.25,z+.02,wall,T); [I.box(a,Y+h+(q+1)*1.25-.05,z-1.12,a+1.24,Y+h+(q+1)*1.25+.22,z+.16,'white') for a in(x0+q-.12,x1-q-1.12)]
    top=Y+h+n*1.25; I.box(c-.7,top-.4,z-1.05,c+.7,top+.9,z+.1,wall,T); I.box(c-.86,top+.9,z-1.15,c+.86,top+1.2,z+.2,'white'); I.box(c-.2,top+1.2,z-.6,c+.2,top+2.1,z-.2,'gold')
    m=max(2,int((w-1)//2.6)); st=(w-1.2)/m; f0=1 if shop else 0
    for fl in range(f0,int(h//4.2)):
        y=Y+1.2+fl*4.2
        for i in range(m): a=x0+.6+st*(i+.5); lit=(i*7+fl*5+k)%4!=0; I.box(a-.95,y-.12,z,a+.95,y+2.95,z+.16,'white'); I.box(a-.72,y+.1,z+.1,a+.72,y+2.7,z+.24,win if lit else 'windowblue',glow=1 if lit else 0); I.box(a-.07,y+.1,z+.2,a+.07,y+2.7,z+.3,'white'); I.box(a-.72,y+1.7,z+.2,a+.72,y+1.84,z+.3,'white'); (I.box(a-1,y-.5,z+.1,a+1,y-.12,z+.7,trim),[I.cross(int(a-.5+j),y-.2,int(z),['f_pink','f_white','f_mari'][(i+j+fl)%3],w=8,h=8) for j in(0,)]) if fl==1 and (i+k)%2==0 else None
        I.box(x0-.1,y+3.3,z,x1+.1,y+3.55,z+.2,'white')
    a=Y+h+1.3; I.box(c-.9,a,z,c+.9,a+2.3,z+.16,'white'); I.box(c-.65,a+.25,z+.1,c+.65,a+2.05,z+.24,win,glow=1); return top
def awning(I,x0,x1,y,z,a='w_red',b='w_white',d=3):
    for x in range(int(x0),int(x1)):
        for k in range(d): I.box(x,y-k*.34,z+k*.95,x+1,y+.3-k*.34,z+(k+1)*.95,a if x%2 else b)
        I.box(x,y-d*.34-.35,z+d*.95-.14,x+1,y-d*.34+.3,z+d*.95,a if x%2 else b)
def sticks(): m=Micro(20,40,20,'waffle'); m.box(2,14,8,18,38,12,'#d9953f'); [m.box(2,14+k*6,7.4,18,15.4+k*6,12.6,'#b8752a') for k in range(5)]; [m.box(2+k*5,14,7.4,3.6+k*5,38,12.6,'#b8752a') for k in range(4)]; m.box(3,30,7,17,38.6,13,'#fff3df'); m.box(6,34,6.6,9,37,13.4,'#d8356f'); m.box(9,0,9,11,14,11,'#c98b56'); return m
def canal():
    """a little town of stepped gables, a canal and a bell tower: Belgium, as our crew imagines it"""
    I=base('canal',seed=126,rx=27,rz=21.5,edge=.16); S=Set(); G=I.gnd; Y=G+1; flat(I,4,6,57,31,'cobble'); W=G-1
    for x in range(60):
        for z in range(3,52):
            if I.hm[x,z]<0: continue
            c=30+1.6*math.sin(z*.13+.6); d=abs(x+.5-c); w=5.4 if z<34 else 5.4+(z-34)*.14
            if d<w: I.b[x,W:G+9,z]=0; I.b[x,W,z]=ID['water']; I.t[x,W,z]=tint('#bfe8ee'); I.b[x,W-1,z]=ID['cobble']; I.hm[x,z]=W; I.noflora[x,z]=True
            elif d<w+1: I.b[x,W-1:G+1,z]=ID['stonebrick']; I.b[x,G,z]=ID['stonebrick']; I.t[x,G,z]=0; I.noflora[x,z]=True
    for x in range(20,40):                                          # the canal runs off the front edge
        zs=[z for z in range(52) if I.hm[x,z]==W and I.b[x,W,z]==ID['water']]
        if zs and max(zs)>38: waterfall(I,[(x,max(zs))],W,13+(x*5)%7)
    dutch(I,6,14,16,Y,13,'plaster','#ffd3dc','plank_painted',1); dutch(I,14,23,18,Y,16,'redbrick',0,'plank_painted',2,shop=True); dutch(I,37,46,18,Y,14,'cream','#fff1d6','plank_teak',3,shop=True); dutch(I,46,54,16,Y,17,'plaster','#cfe6f4','plank_painted',4)
    dutch(I,20,27,9,Y,11,'plaster','#ffe9b8','plank_teak',5,dz=5); dutch(I,34,41,9,Y,12,'redbrick',0,'plank_painted',6,dz=5)
    a,b,z0,z1=27,34,4,11                                            # the bell tower
    I.fill(a,Y+5,z0,b,Y+25,z1,'sandbrick'); [I.fill(x,W,z0,x+1,Y+6,z1,'sandbrick') for x in(a,b-1)]; I.box(a-.3,Y+15,z0-.3,b+.3,Y+15.6,z1+.3,'white'); I.box(a-.5,Y+24.6,z0-.5,b+.5,Y+25.4,z1+.5,'white')
    for x in(a+1.2,b-2.9): I.box(x,Y+17,z1-.02,x+1.7,Y+22.6,z1+.14,'white'); I.box(x+.25,Y+17.3,z1+.05,x+1.45,Y+22.2,z1+.24,'windowdark'); [I.box(x+.25,Y+17.8+q*.9,z1+.1,x+1.45,Y+18.1+q*.9,z1+.3,'plank_teak') for q in range(5)]
    I.box(a+1.7,Y+9.6,z1,b-1.7,Y+13.2,z1+.2,'navy'); I.box(a+2,Y+9.9,z1+.1,b-2,Y+12.9,z1+.32,'white',glow=1); I.box(30.4,Y+11.2,z1+.3,30.62,Y+12.6,z1+.38,'navy'); I.box(30.4,Y+11.2,z1+.3,31.6,Y+11.42,z1+.38,'navy')
    for x in(a-.3,b-.9): [I.box(x,Y+25.4,z,x+1.2,Y+28.4,z+1.2,'sandbrick') or I.box(x+.3,Y+28.4,z+.3,x+.9,Y+30,z+.9,'roofslate') for z in(z0-.3,z1-.9)]
    I.fill(a+1,Y+25,z0+1,b-1,Y+30,z1-1,'sandbrick'); [I.box(x,Y+26,z1-1.02,x+1.1,Y+29,z1-.9,'windowwarm',glow=1) for x in(28.7,31.1)]; I.box(a+.7,Y+30,z0+.7,b-.7,Y+30.5,z1-.7,'white')
    for k in range(9): q=k*.3; I.box(a+.9+q,Y+30.5+k*.9,z0+.9+q,b-.9-q,Y+31.4+k*.9,z1-.9-q,'roofslate')
    I.box(30.3,Y+38.6,7.3,30.7,Y+41,7.7,'gold'); I.box(30,Y+40,7,31,Y+41,8,'gold')
    I.box(15,Y,18,22,Y+3.9,18.2,'plank_painted'); I.box(15.4,Y+.9,18.1,19,Y+3.5,18.3,'windowwarm',glow=2); I.box(19.7,Y,18.1,21.6,Y+3.6,18.3,'plank_teak'); awning(I,15,22,Y+4.5,18.1,'w_blue'); I.box(14.8,Y+5.0,18.05,22.2,Y+6.8,18.5,'navy'); text(I,'COMICS',18.5,Y+5.3,18.5,.155,'gold')
    I.box(38,Y,18,45,Y+3.9,18.2,'plank_teak'); I.box(41,Y+.9,18.1,44.6,Y+3.5,18.3,'windowwarm',glow=2); I.box(38.4,Y,18.1,40.3,Y+3.6,18.3,'plank_dark'); awning(I,38,45,Y+4.5,18.1,'w_red'); I.box(37.6,Y+5.0,18.05,45.4,Y+6.8,18.5,'plank_dark',tint('#a06a4a')); text(I,'CHOCOLATE',41.5,Y+5.45,18.5,.114,'cream')
    for x in range(20,41):                                          # the bridge
        u=(x-20)/20; y=Y+.35+math.sin(u*math.pi)*4.2; d=abs(x+.5-30.5); lo=W+1 if d>5.6 else W+1.2+math.sqrt(max(0,1-(d/5.9)**2))*4.4; I.box(x,min(lo,y-.5),24,x+1,y,29.4,'stonebrick'); I.box(x,y,24,x+1,y+1.3,24.6,'stonebrick'); I.box(x,y,28.8,x+1,y+1.3,29.4,'stonebrick'); I.box(x-.02,y+1.3,23.9,x+1.02,y+1.6,24.7,'white'); I.box(x-.02,y+1.3,28.7,x+1.02,y+1.6,29.5,'white'); I.box(x,y,24.6,x+1,y+.12,28.8,'pave')
    I.noflora[18:43,22:31]=True
    for x in(23.2,37.2): y=Y+.35+math.sin((x-20)/20*math.pi)*4.2; I.box(x,y+1.6,28.8,x+.3,y+4.6,29.1,'charcoal'); I.box(x-.35,y+4.6,28.45,x+.65,y+5.8,29.45,'lamp',glow=3); I.box(x-.5,y+5.8,28.3,x+.8,y+6.1,29.6,'charcoal'); I.lamp(x,y+5,30,'#ffcf8a',7,1.5)
    S.add('boat',boat(True,'#ffc7da'),(30.4,W+.75,37),1.9,.5,origin=(-11,0,-32))
    I.box(45.2,Y,24,52.6,Y+3,27.4,'plank_painted'); I.box(45,Y+3,23.8,52.8,Y+3.3,27.6,'white'); [I.box(x,Y+3,z,x+.4,Y+7,z+.4,'white') for x in(45.2,52.2) for z in(24,27)]; awning(I,45,53,Y+7.6,23.6,'w_yellow',d=5); I.box(46.2,Y+.6,27.4,51.6,Y+2.4,27.55,'white'); text(I,'WAFFLES',48.9,Y+.9,27.55,.115,'red'); S.add('waffle',sticks(),(49,Y+8.8,26),2.1); I.lamp(49,Y+5,28,'#ffcf8a',7,1.4)
    for x,z,c in((8,24,'w_pink'),(13,27,'w_blue')): parasol(I,x,Y,z,c,2.1); I.box(x-1,Y+1.5,z-1,x+1,Y+1.8,z+1,'white'); I.box(x-1.9,Y,z+.6,x-1.1,Y+1,z+1.4,'plank_teak'); I.box(x+1.2,Y,z-.4,x+2,Y+1,z+.4,'plank_teak')
    I.box(6.4,Y+7.6,16.6,12.6,Y+11.6,16.9,'white'); I.box(6.1,Y+7.9,16.6,12.9,Y+11.3,16.9,'white'); I.box(11.6,Y+6.8,16.6,12.8,Y+7.8,16.9,'white'); I.box(12.4,Y+6.2,16.6,13.1,Y+6.9,16.9,'white'); text(I,'HA!',9.5,Y+8.3,16.9,.3,'red')
    for i in range(9):
        q=rng(('l',i)); z=int(q.integers(33,42)); x=int(30+q.choice([-4,4])+q.integers(-1,1)) 
        if I.b[x,W,z]==ID['water']: I.quad((x,W+.94,z+1),(1,0,0),(0,0,-1),'lily',0,(0,0,16,16),0,0,(0,1,0)); (I.cross(x,W+.9,z,'f_pink',w=11,h=11) if i%2 else None)
    string(I,(14,Y+12,18.4),(27,Y+14,11.2),1.4); string(I,(34,Y+14,11.2),(46,Y+12,18.4),1.4); bulbs(I,(23.4,Y+8.6,28.8),(37.4,Y+8.6,28.8),1.6) if False else None
    cherry(I,4,31,8,4.2,3); cherry(I,56,30,8,4.2,8); cherry(I,12,41,5.6,2.8,5,puffs=4); cherry(I,47,42,5.6,2.8,11,puffs=4); cherry(I,24,4,9,4.6,2); cherry(I,37,4,9,4.6,6); lamppost(I,20,Y,33,4); lamppost(I,41,Y,33,4); bench(I,46,Y,31); bush(I,22,42,1.4,'leaf_cherry',PINKS[1]); bush(I,38,42,1.4); fence(I,[(9,40),(16,43)]); done(I,S,'canal',.40,.16)
def xbuck():
    m=Micro(44,44,5,'xbuck')
    for a in(0,1):
        for q in np.linspace(0,1,90): x=4+36*q; y=4+36*(q if a else 1-q); c='#e0384f' if q<.17 or q>.83 else '#ffffff'; m.box(x-3.4,y-3.4,a*1.6,x+3.4,y+3.4,a*1.6+2.6,c)
    return m
def crossing():
    hill=lambda X,Z,e: 12.4*ss(20,15.5,X)*ss(37,31.5,Z)*ss(3,9,Z)+12.4*ss(40,44.5,X)*ss(37,31.5,Z)*ss(3,9,Z)+.5*fbm(X/9,Z/9,7)*ss(24,12,Z)
    I=base('crossing',seed=97,rx=28,rz=21,hf=hill,depth=19); S=Set(); G=I.gnd; Y=G+1; T=26
    P=np.stack([np.arange(0,60,.5),np.full(120,G+1.32),np.full(120,T+.0)],1)
    for x in range(17,43):
        for z in range(20,33):
            if I.hm[x,z]>G or I.hm[x,z]<G: I.b[x,G+1:G+20,z]=0; I.b[x,G-2:G,z]=ID['dirt']; I.b[x,G,z]=ID['grass']; I.hm[x,z]=G
    track_ground(I,[(p[0],p[2],p[1]) for p in P if 16<p[0]<44],G)
    for x in(15,43):
        for q in range(-5,6):
            for y in range(G+1,G+12):
                r=math.hypot(q,max(0,y-G-5))
                if r<=3.75:
                    for d in(range(-14,3) if x<30 else range(0,16)):
                        if 0<=x+d<60: I.b[x+d,y,T+q]=0
                elif r<5.3 or (abs(q)==4 and y<=G+5):
                    for d in range(2): I.b[x+d,y,T+q]=ID['stonebrick' if (y+q)%5 else 'whitebrick']; I.t[x+d,y,T+q]=0
        X=17 if x<30 else 42.86; I.box(X,Y+9.2,T-1.6,X+.14,Y+10.9,T+1.6,'navy'); I.box(X-.02 if x<30 else X-.05,Y+9.5,T-1.3,X+.2,Y+10.6,T+1.3,'gold')
        for y in range(G,G+10):
            for z in range(T-4,T+5):
                for d in(range(-13,-3) if x<30 else range(5,15)):
                    if 0<=x+d<60 and I.ok(x+d,y,z) and I.b[x+d,y,z]!=0: I.t[x+d,y,z]=tint('#2c2f4a')
    rails(I,P,3,57)
    for z in list(range(5,24))+list(range(29,48)):
        for x in range(27,34):
            if I.hm[x,z]>=0: h=I.hm[x,z]; I.b[x,h,z]=ID['stonebrick' if x in(27,33) else 'stone']; I.t[x,h,z]=0 if x in(27,33) else tint('#d9cbdc'); I.noflora[x,z]=True
    for z in list(range(6,20,4))+list(range(36,47,4)): h=I.hm[30,z]; I.hm[30,z]>=0 and I.box(30.3,h+1,z,30.7,h+1.06,z+2.2,'white')
    for z in(20.6,32.4): I.box(27.2,Y,z,33.8,Y+.07,z+.55,'white')
    for k in range(14): I.box(27+k*.5,Y+.02,23.4,27.46+k*.5,Y+.36,28.6,'plank_oak',tint('#d9b48a') if k%2 else 0)
    I.noflora[16:44,21:32]=True
    # front and back barriers, and the signs that go with them
    for (x,z,s) in((35.2,32.6,1),(25.0,19.4,-1)):
        I.box(x-.5,Y,z-.5,x+.7,Y+2.6,z+.7,'white'); I.box(x-.6,Y+2.6,z-.6,x+.8,Y+2.9,z+.8,'red'); I.box(x-.6,Y,z-.6,x+.8,Y+.4,z+.8,'charcoal')
        a=x+1.9*s; I.box(a,Y,z,a+.4,Y+8.4,z+.4,'white'); I.box(a-.3,Y,z-.3,a+.7,Y+.5,z+.7,'charcoal'); S.add('x'+('a' if s>0 else 'b'),xbuck(),(a-1.7,Y+6.2,z+.42),1.4,0); I.box(a-1.5,Y+4.1,z+.4,a+1.9,Y+5.5,z+.7,'charcoal'); [I.box(a+q,Y+4.3,z+.7,a+q+1,Y+5.3,z+.78,'charcoal',tint('#5a2433')) for q in(-1.2,.6)]
    S.add('gateA',gatearm(),(35.3,Y+2.3,33.0),1.12,math.pi,origin=(-4,-3,-2)); S.add('gateB',gatearm(),(25.0,Y+2.3,19.4),1.12,0,origin=(-4,-3,-2))
    # stop, look, ask
    I.box(13.2,Y,41,13.6,Y+7,41.4,'plank_teak'); I.box(20.4,Y,41,20.8,Y+7,41.4,'plank_teak'); I.box(12.6,Y+1.5,41.4,21.4,Y+8.6,41.7,'plank_painted'); I.box(12.4,Y+8.6,41.2,21.6,Y+9.1,41.9,'tinred')
    for i,(w,c) in enumerate((('STOP','red'),('LOOK','orange' if 'orange' in ID else 'gold'),('ASK','teal' if 'teal' in ID else 'w_green'))): text(I,w,17,Y+6.55-i*2.15,41.7,.165,c,0,.16)
    # the keeper's hut
    I.fill(18,Y,9,25,Y+5,15,'plank_painted'); gable(I,18,9,25,15,Y+5,'rooftile',over=1,axis='x',end='plank_painted',ridge='white'); I.box(19,Y+1.7,15,21,Y+3.9,15.12,'windowwarm',glow=2); I.box(22.4,Y,15,24.2,Y+3.6,15.14,'plank_teak'); I.box(18.8,Y+1.4,15,21.2,Y+1.7,15.5,'plank_teak'); [I.cross(19+q,Y+1.6,14.95,'f_pink',w=9,h=8) for q in(0,.8,1.5)]; I.noflora[17:27,8:18]=True; I.lamp(20,Y+3,17.5,'#ffcf8a',7,1.2)
    cherry(I,8,20,9,5.4,1); cherry(I,52,19,10,6,2,puffs=8); cherry(I,8,36,7,3.7,3); cherry(I,51,37,7,4.1,5); cherry(I,40,11,11,6,7,puffs=8); bush(I,37,41,1.4,'leaf_cherry',PINKS[1]); bush(I,24,45,1.2); lamppost(I,36.4,Y,43,4); fence(I,[(37,36),(42,36)]); fence(I,[(17,34),(25,34)]); bench(I,39,Y,37); done(I,S,'crossing',.36,.14)
def trees():
    I=Isl(224,34,18,'d_trees'); G=2; I.gnd=G; I.fill(0,1,0,224,2,18,'dirt'); I.fill(0,2,0,224,3,18,'grass',GRASS[3]); I.hm=np.full((224,18),G); I.noflora=np.zeros((224,18),bool); Y=G+1; q=rng('line')
    for x,h,r in((13,11,5.6),(30,14,7.2),(44,9,4.4),(66,13,7.0),(82,9,4.6),(104,12,6.2),(121,15,7.8),(139,9,4.4),(160,12,6.4),(176,10,5),(198,14,7.2),(214,9,4.4)): cherry(I,x,8,h,r,x,puffs=9)
    for x,h in((21,9),(39,13),(54,11),(58,8),(92,12),(113,9),(131,10),(149,13),(153,9),(168,8),(187,12),(206,10)): pine(I,x,4+int(q.integers(0,2)),h)
    for x in(3,21,39,50,73,88,98,127,145,171,183,193,209,220): bush(I,x,12,1.4+.3*(x%3),'leaf_cherry' if x%2 else 'leaf_bush',PINKS[x%3] if x%2 else None)
    for x in(50,95,144,190): lamppost(I,x+.0,Y,14,4)
    fence(I,[(58,15),(80,15)]); fence(I,[(128,15),(142,15)]); fence(I,[(2,15),(16,15)]); rock(I,109,Y,13,1.2); rock(I,33,Y,13,1); S=Set(); fluff(I,.8); flora(I,.5,fd=.2); put(I,S,'d_trees',dict(G=G),rays=48)
if __name__=='__main__': n=sys.argv[1]; t=time.time(); globals()[n](); print(n,round(time.time()-t,1),'s')
