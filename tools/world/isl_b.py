"""Quiz, Innovation, Speaking, Utsav."""
from isl_a import *
import sys,time
def temple_tier(I,x0,z0,x1,z1,y,h,a='mossbrick',b='mossybrick',cap='stonebrick'):
    g=rng((x0,y)); 
    for x in range(x0,x1):
        for z in range(z0,z1):
            for Y in range(y,y+h):
                e=x in(x0,x1-1) or z in(z0,z1-1); I.b[x,Y,z]=ID[(cap if Y==y+h-1 else b if g.random()<.42 else a) if e or Y==y+h-1 else 'stone']
            I.hm[x,z]=y+h-1; I.noflora[x,z]=True
    for x in range(x0,x1,2): 
        for z in(z0,z1-1): I.box(x+.15,y+h,z+.15,x+.85,y+h+.7,z+.85,cap)
def quiz():
    G=32; I=Isl(100,96,92,'quiz'); S=Set()
    def hf(X,Z,e): return (18*np.exp(-(((X-12)/11)**2+((Z-20)/13)**2))+13*np.exp(-(((X-90)/11)**2+((Z-20)/12)**2)))*np.clip(e*6,0,1)+1.1*fbm(X/10,Z/10,2)*ss(54,42,Z)
    J=tints('#e6f7d2','#a8d596',14); island(I,50,48,45,40,G,23,hf,seed=61,edge=.24,gt=J)
    # pool below the fall on the left
    for x in range(8,30):
        for z in range(36,56):
            if ((x-19)/9)**2+((z-46)/8)**2<1+.2*noise(x/3,z/3,8) and I.hm[x,z]>=0: I.b[x,G:G+8,z]=0; I.b[x,G,z]=ID['greenwater']; I.b[x,G-1,z]=ID['gravel']; I.hm[x,z]=G; I.noflora[x,z]=True
    for x in(16,17,18,19):
        for z in range(44,14,-1):
            t=I.top(x,z)
            if t>G+3:
                for y in range(G+1,min(t+1,G+17)): I.set(x,y,z+1,'fall')
                break
    lay(I,'quiz')
    cx=50; tiers=[(26,12,74,50,4),(30,15,70,46,4),(34,18,66,42,4),(38,21,62,38,4)]; y=G+1
    for (x0,z0,x1,z1) in(tiers[0][:4],):
        for x in range(x0-2,x1+2):
            for z in range(z0-2,z1+3):
                if I.hm[x,z]>=0: I.b[x,G+1:G+20,z]=0; I.b[x,G,z]=ID['mossrock'] if (x*3+z)%4 else ID['grass']; I.hm[x,z]=G
    for (x0,z0,x1,z1,h) in tiers: temple_tier(I,x0,z0,x1,z1,y,h); y+=h
    top=y
    for k in range(17):                                             # grand stair
        z=38+k; yy=top-1-k
        if yy<G: break
        for x in range(cx-5,cx+5):
            I.b[x,yy+1:yy+8,z]=0; I.b[x,G+1:yy+1,z]=ID['stonebrick']
            if z>=38: I.stair(x,yy+1-1+0,z,'stonebrick',3) if False else None
        for x in(cx-6,cx+5): I.b[x,G+1:yy+2,z]=ID['mossybrick']; I.box(x+.1,yy+2,z,x+.9,yy+2.4,z+1,'stonebrick')
    # open hall on the summit
    for x in(39,43,56,60): 
        for z in(23,35): I.box(x+.05,top,z+.05,x+.95,top+6,z+.95,'mossbrick'); I.box(x-.15,top+5.4,z-.15,x+1.15,top+6,z+1.15,'stonebrick'); I.box(x-.1,top,z-.1,x+1.1,top+.5,z+1.1,'stonebrick')
    I.box(38,top+6,22,62,top+7,37,'stonebrick'); I.box(38.6,top+7,22.6,61.4,top+7.6,36.4,'mossybrick'); 
    for x in np.arange(38.5,61.5,1.5): I.box(x,top+7.6,35.6,x+.8,top+8.3,36.4,'gold')
    for x in(40.5,57.5): I.box(x,top+.2,36.2,x+2,top+.5,37.6,'gold')
    S.add('q',bigq(),(cx,top+18,31),4.6,0,origin=(-22,-31,-7))
    e=elephant(); S.add('eleL',e,(37,G+1,55),2.7,.16); S.add('eleR',e,(64,G+1,55),2.7,-.16)
    def torch(x,y,z,h=3): I.box(x+.3,y,z+.3,x+.7,y+h,z+.7,'plank_dark'); I.box(x+.12,y+h,z+.12,x+.88,y+h+.4,z+.88,'charcoal'); I.box(x+.25,y+h+.4,z+.25,x+.75,y+h+1.2,z+.75,'glow',glow=3); I.lamp(x+.5,y+h+.9,z+.8,'#ffb45a',7,1.4)
    for (x,z,yy) in((43,55,G+1),(56,55,G+1),(31,48,G+5),(68,48,G+5),(35,44,G+9),(64,44,G+9),(39,40,G+13),(60,40,G+13)): torch(x,yy,z,2.6)
    for i,c in enumerate(('#ff6a7c','#ffc83d','#35b5a7','#8a5fe0')): S.add('bz%d'%i,buzzer(c),(33+i*6.4,G+1,77),2.4)
    halt(I,8,G,64,14,'QUIZ','quiz')
    for (x,z,h,r) in((12,26,17,7),(28,8,16,7),(74,9,17,7),(90,30,16,7),(86,12,14,6),(6,40,12,5.5)): jungletree(I,x,z,h,r)
    for (x,z,h,r,s) in((82,50,11,6.5,1),(5,56,8,4.6,2),(94,60,8,4.6,4),(30,57,7,4,5)): cherry(I,x,z,h,r,s,puffs=7 if h>9 else 6)
    cherry(I,27,30,6,3.6,8,y=G+5); cherry(I,72,24,6,3.6,9,y=G+5); cherry(I,67,38,5,3.2,10,y=G+9)
    for (x,z,h) in((78,40,9),(24,52,8),(92,48,8),(88,74,8)): palm(I,x,z,h)
    vines(I,50,30,26,.2,5); 
    for i in range(16):
        g=rng(('lil',i)); x,z=int(g.integers(11,27)),int(g.integers(39,54))
        if I.b[x,G,z]==ID['greenwater']: I.quad((x,G+.93,z+1),(1,0,0),(0,0,-1),'lily',0,(0,0,16,16),0,0,(0,1,0)); (I.cross(x,G+.9,z,'f_pink',w=9,h=9) if i%3==0 else None)
    g=rng('jf')
    clearfor(I,[(-24,11),(-13,12),(0,14),(12,12),(24,11)]); flora(I,.50,('fern','f_pink','fern','f_violet','f_white','fern'),.26,on=('grass','mossrock'),tn=tints('#e4f7cf','#a9d794',6)); fluff(I,.75); ivy(I,64,12); ores(I,['topaz','amethyst'],.006); put(I,S,'quiz')
# ------------------------------------------------------------------ innovation
def ideas():
    G=30; I=Isl(104,96,92,'ideas'); S=Set()
    def hf(X,Z,e): return 10*np.exp(-(((X-20)/11)**2+((Z-18)/10)**2))*np.clip(e*6,0,1)+.8*fbm(X/10,Z/10,2)*ss(54,42,Z)
    island(I,52,48,46,40,G,22,hf,seed=71,edge=.22,strat=('sandstone','limestone','sandstone','granite'))
    for x in range(I.W):                                            # lagoon and beach
        for z in range(I.D):
            if I.hm[x,z]<0: continue
            q=((x-38)/22)**2+((z-40)/15)**2+.2*noise(x/6,z/6,6)
            if q<1: I.b[x,G:,z]=0; I.b[x,G,z]=ID['water']; I.b[x,G-1,z]=ID['sand']; I.t[x,G,z]=tint('#c8fff2'); I.hm[x,z]=G; I.noflora[x,z]=True
            elif q<1.5 and I.hm[x,z]<=G+2: I.b[x,G+1:,z]=0; I.b[x,G,z]=ID['sand']; I.t[x,G,z]=0; I.hm[x,z]=G
    lay(I,'ideas')
    px,pz=68,33
    for x in range(px-15,px+16):
        for z in range(pz-14,pz+15):
            d=max(abs(x+.5-px),abs(z+.5-pz),(abs(x+.5-px)+abs(z+.5-pz))*.72)
            if d<13 and 0<=z and I.hm[x,z]>=0:
                I.b[x,G+1:G+30,z]=0; I.b[x,G-1:G+1,z]=ID['concrete']; I.b[x,G+1,z]=ID['concrete' if d<11.8 else 'stonebrick']; I.hm[x,z]=G+1; I.noflora[x,z]=True
                if 8.4<d<9.4: I.b[x,G+1,z]=ID['yellow']
                if d<4.4: I.b[x,G+1,z]=ID['charcoal']
    for a in range(4):
        t=a*math.pi/2+.785; x,z=px+math.cos(t)*4.6,pz+math.sin(t)*4.6; I.box(x-.6,G+2,z-.6,x+.6,G+4.4,z+.6,'charcoal'); I.box(x-.8,G+4.4,z-.8,x+.8,G+4.8,z+.8,'yellow')
    S.add('rocket',rocket(),(px,G+4.6,pz),4.5)
    tx,tz=79,28                                                     # service tower
    for y in range(G+2,G+42):
        for (dx,dz) in((0,0),(4,0),(0,4),(4,4)): I.box(tx+dx+.25,y,tz+dz+.25,tx+dx+.75,y+1,tz+dz+.75,'red' if (y//4)%2 else 'white')
        if (y-G-2)%4==0:
            c='red' if (y//4)%2 else 'white'
            for d in(0,4): I.box(tx+.25,y,tz+d+.3,tx+4.75,y+.35,tz+d+.7,c); I.box(tx+d+.3,y,tz+.25,tx+d+.7,y+.35,tz+4.75,c)
        k=(y-G-2)%4
        for d in(0.3,4.4): I.box(tx+.5+k,y+.1,tz+d,tx+1.5+k,y+1.05,tz+d+.25,'white' if (y//4)%2 else 'red')
    for y in(G+12,G+22,G+31): I.box(px+3.6,y,tz+3.2,tx+1,y+.5,tz+5.4,'gold'); I.box(px+3.6,y+.5,tz+3.2,tx+1,y+1.5,tz+3.45,'white'); I.box(px+3.6,y+.5,tz+5.15,tx+1,y+1.5,tz+5.4,'white')
    I.box(tx+2,G+42,tz+2,tx+3,G+47,tz+3,'white'); I.box(tx+2.1,G+47,tz+2.1,tx+2.9,G+47.8,tz+2.9,'glowpink',glow=3); I.lamp(tx+2.5,G+47,tz+4,'#ff8ab8',6)
    # lighthouse
    lx,lz=17,20; ly=I.top(lx,lz)+1
    for y in range(24):
        r=3.9-y*.075
        for x in range(lx-5,lx+6):
            for z in range(lz-5,lz+6):
                d=math.hypot(x-lx,z-lz)
                if d<r+.2: I.b[x,ly+y-1,z]=ID['white' if (y//4)%2 else 'pink']; I.hm[x,z]=ly; I.noflora[x,z]=True
    y=ly+23; 
    for x in range(lx-5,lx+6):
        for z in range(lz-5,lz+6):
            d=math.hypot(x-lx,z-lz)
            if d<4: I.b[x,y,z]=ID['white']
            if 2.9<d<4: I.box(x+.2,y+1,z+.2,x+.8,y+1.9,z+.8,'plank_painted')
            if d<1.9: I.b[x,y+1:y+4,z]=ID['glow']
            if d<2.9: I.b[x,y+4,z]=ID['red']
            if d<1.6: I.b[x,y+5,z]=ID['red']
    I.box(lx-.1,y+6,lz-.1,lx+1.1,y+7.4,lz+1.1,'gold'); I.lamp(lx,y+2,lz+3,'#ffd38a',14,1.8)
    # windmill
    wx,wz=40,16; wy=I.top(wx,wz)+1
    for k in range(14):
        r=3.6-k*.12
        for x in range(wx-5,wx+6):
            for z in range(wz-5,wz+6):
                if math.hypot(x-wx,z-wz)<r+.3: I.b[x,wy+k-1,z]=ID['plaster' if k not in(0,1,13) else 'stonebrick']; I.hm[x,z]=max(I.hm[x,z],wy); I.noflora[x,z]=True
    for k in range(4): r=3.4-k*.85; I.box(wx+.5-r,wy+13+k*.8,wz+.5-r,wx+.5+r,wy+13.8+k*.8,wz+.5+r,'rooftile')
    I.box(wx-.5,wy,wz+3.6,wx+1.5,wy+3,wz+4.2,'plank_teak'); I.box(wx-.2,wy+6,wz+2.9,wx+1.2,wy+7.6,wz+3.7,'windowwarm',glow=1); S.add('vanes',vanes(),(wx+.5,wy+11.4,wz+4.6),4.2,0,origin=(-35,-35,0))
    # workshop
    bx,bz=86,44
    for x in range(bx,bx+12):
        for z in range(bz,bz+12):
            if I.ok(x,G,z) and I.hm[x,z]>=0: I.b[x,G+1:G+14,z]=0; I.b[x,G,z]=ID['pave']; I.hm[x,z]=G; I.noflora[x,z]=True
    I.fill(bx,G+1,bz,bx+11,G+6,bz+9,'tinblue'); I.fill(bx,G+1,bz,bx+11,G+2,bz+9,'stonebrick'); I.box(bx+3,G+1,bz+8.95,bx+8,G+5,bz+9.15,'plank_painted'); I.box(bx+3.4,G+1,bz+9.1,bx+7.6,G+4.6,bz+9.2,'windowwarm',glow=1); gable(I,bx,bz,bx+11,bz+9,G+6,'tinred',over=1,axis='x',end='plaster',ridge='plank_painted')
    for i in range(3): I.quad((bx+1+i*3.3,G+7.6,bz+8.4),(2.8,0,0),(0,2.2,-2.3),'windowblue',tint('#8aa8ff'),(0,0,16,16),1,0)
    halt(I,34,G,64,15,'IDEAS','ideas')
    for (x,z,h) in((14,46,9),(22,58,8),(58,54,8),(30,18,9),(94,30,9),(8,34,8),(56,14,9)): palm(I,x,z,h)
    for (x,z,h,r,s) in((94,60,9,5,1),(8,56,9,5.5,2),(52,18,8,4.6,3),(84,16,10,5.5,4),(29,28,7,4,5),(84,80,8,4.6,6),(60,58,6,3.6,7)): cherry(I,x,z,h,r,s)
    for (x,z,c) in((24,56,'w_pink'),(34,57,'w_yellow'),(46,57,'w_blue')):
        if I.hm[x,z]>=0: I.box(x+.42,G+1,z+.42,x+.58,G+4,z+.58,'plank_painted'); [I.box(x+.5-r,G+4+k*.35,z+.5-r,x+.5+r,G+4.35+k*.35,z+.5+r,c if k%2==0 else 'w_white') for k,r in enumerate((1.9,1.5,1.0,.4))]; I.box(x+1.6,G+1,z,x+2.6,G+1.2,z+2.2,c)
    S.add('boat',boat(True,'#8fd6ff'),(34,G+.55,40),1.7,1.1,origin=(-11,0,-32))
    clearfor(I,[(-22,11),(-10,12),(4,12),(16,12),(26,11)]); flora(I,.26,('f_yellow','f_pink','f_white','f_mari'),.14); fluff(I,.8); ivy(I,30); ores(I,['topaz','cyanite'],.006); put(I,S,'ideas')
# ------------------------------------------------------------------ speaking
def facade(I,x0,x1,z,y,h,wall,trim,k=0,win='windowwarm'):
    I.fill(x0,y,z-5,x1,y+h,z,'plaster',tint(wall)); I.box(x0-.2,y+h-.5,z-5.2,x1+.2,y+h,z+.35,'white'); I.box(x0-.1,y,z-.02,x1+.1,y+.7,z+.25,'sandbrick')
    n=max(1,(x1-x0-1)//3); st=(x1-x0)/n
    for fl in range((h-1)//4):
        yy=y+1+fl*4
        for i in range(n):
            a=x0+st*i+st/2; lit=(i*7+fl*3+k)%3!=0; I.box(a-.95,yy-.1,z,a+.95,yy+2.7,z+.18,'white'); I.box(a-.7,yy,z+.12,a+.7,yy+2.1,z+.26,win if lit else 'windowdark',glow=1 if lit else 0); I.box(a-.5,yy+2.1,z+.12,a+.5,yy+2.45,z+.26,win if lit else 'windowdark',glow=1 if lit else 0)
            if lit and fl==0: I.lamp(a,yy+1,z+1.4,'#ffbe6e',4,.8)
        I.box(x0,yy+3.05,z,x1,yy+3.3,z+.6,trim)
def parasol(I,x,y,z,c='w_orange',r=2):
    I.box(x-.08,y,z-.08,x+.08,y+3,z+.08,'plank_teak')
    for k,q in enumerate((1,.8,.52,.2)): I.box(x-r*q,y+2.8+k*.3,z-r*q,x+r*q,y+3.1+k*.3,z+r*q,c if k%2==0 else 'w_white')
def speaking():
    G=32; I=Isl(104,92,96,'speaking'); S=Set()
    def hf(X,Z,e): return 9.0*ss(33,16,Z)*np.clip(e*8,0,1)+.8*fbm(X/10,Z/10,2)*ss(8,2,Z)
    island(I,52,49,47,42,G,22,hf,seed=81,edge=.18,strat=('sandstone','granite','sandstone','limestone'))
    st=['sandstone','sandbrick']
    for x in range(I.W):
        for z in range(I.D):
            if I.hm[x,z]<0: continue
            if 36<=z<=60 and 5<x<99: 
                q=min(1,(I.edge[x,z])*14)
                I.b[x,G:,z]=0; I.b[x,G,z]=ID['water']; I.b[x,G-1,z]=ID['sand']; I.t[x,G,z]=tint('#b9c9ff'); I.hm[x,z]=G; I.noflora[x,z]=True
            elif 12<=z<36 and 5<x<99:
                h=G+int((36-z)*.5)+0; h=min(h,G+10); I.b[x,G:,z]=0; I.b[x,G-3:h+1,z]=ID['sandstone']; I.b[x,h,z]=ID['sandbrick' if (z//2)%2 else 'sandstone']; I.hm[x,z]=h; I.noflora[x,z]=True
                if (36-z)%2==1 and h<G+10: I.box(x,h+1,z,x+1,h+1.5,z+.6,'sandstep') if False else None
    for x in range(I.W):                                            # close the river at the rim with falls
        for z in range(36,61):
            if I.b[x,G,z]==ID['water']:
                for dx in(1,-1):
                    if I.ok(x+dx,G,z) and I.hm[x+dx,z]<0 and I.b[x+dx,G,z]==0:
                        for k in range(26): I.set(x+dx,G-k,z,'fall',tint('#b9c9ff'),soft=True)
    lay(I,'speaking')
    Y=G+11
    for (a,b,h,w,t) in((9,20,13,'#ffd9b8','teal'),(21,31,17,'#ffc6d4','gold'),(33,43,12,'#fff0d6','pink'),(62,72,13,'#ffd0dc','teal'),(73,85,18,'#ffe2b8','pink'),(86,95,12,'#ffcfc0','gold')): facade(I,a,b,14,Y-1,h,w,t,a)
    for (x,y,d) in((12,Y+12,'pink'),(24,Y+16,'teal'),(65,Y+12,'gold'),(77,Y+17,'pink')): chhatri(I,x,y,9,2,'white',d)
    for (x,z,w) in((9,20,4),(34,20,4),(66,20,4),(88,20,4)): 
        y=I.hm[x+1,z]+1; I.fill(x,y,z-1,x+5,y+1,z+4,'sandbrick'); chhatri(I,x,y+1,z-1,2,'sandbrick','pink' if x%2 else 'teal')
    # stage on the water
    I.fill(39,G-1,32,66,G+3,50,'sandbrick'); I.fill(39,G+3,32,66,G+4,50,'plank_cherrywood'); 
    for x in range(39,66): I.box(x,G+3.4,50,x+1,G+4,50.3,'gold'); I.box(x+.2,G+1.4,50,x+.8,G+3.1,50.15,'lotus')
    for x in(39,40,64,65): I.fill(x,G+4,34,x+1,G+20,36,'white'); 
    I.box(38,G+20,33.4,67,G+22,36.6,'white'); I.box(38.5,G+22,33.6,66.5,G+23,36.4,'pink'); I.box(40,G+23,34,65,G+23.8,36,'gold')
    for k,x in enumerate(np.arange(41,64,.75)): I.box(x,G+4,33.4+(k%2)*.3,x+.75,G+20,33.9+(k%2)*.3,'maroon' if k%2 else 'red',tint('#ffb8c8'))
    for x in np.arange(41,64,1.5): q=abs(x+.75-52.5)/11.5; I.box(x,G+20-1.2-3.4*q*q,34.6,x+1.5,G+20,35.2,'pink')
    for x in np.arange(39,66,1.5): I.box(x+.5,G+22.2,36.4,x+1,G+22.7,36.7,'glow',glow=3)
    for (x) in(43,52.5,62): I.lamp(x,G+18,39,'#ffc88a',12,1.6)
    S.add('mic',mic(),(52.5,G+4,43),2.4)
    for x in(41,63): I.box(x-.8,G+4,46,x+1.8,G+7.4,48,'charcoal'); I.box(x-.4,G+4.4,47.95,x+1.4,G+5.6,48.1,'palegrey'); I.box(x-.2,G+5.9,47.95,x+1.2,G+7,48.1,'palegrey')
    for (x,z,c) in((16,32,'w_orange'),(25,30,'w_pink'),(32,33,'w_yellow'),(72,32,'w_pink'),(80,30,'w_orange'),(90,33,'w_yellow'),(21,26,'w_blue'),(85,26,'w_blue')): parasol(I,x,I.hm[x,z]+1,z,c,2.2)
    for i in range(30):
        g=rng(('dy',i)); x,z=g.uniform(8,96),g.uniform(20,35); h=I.hm[int(x),int(z)]+1
        if not 37<x<68: I.box(x,h,z,x+.4,h+.2,z+.4,'brick'); I.box(x+.12,h+.2,z+.12,x+.28,h+.5,z+.28,'glow',glow=3); (I.lamp(x,h+.6,z,'#ffb45a',3.4,.8) if i%2 else None)
    S.add('diya',diya(),(0,0,0),1.7,0,origin=(-6,-1,-6)); S.add('lant',lantern('#ffb867'),(0,0,0),2.0,0,origin=(-7,-10,-7)); S.add('lant2',lantern(PK2),(0,0,0),2.0,0,origin=(-7,-10,-7)); S.add('boat',boat(),(24,G+.55,50),1.9,1.3,origin=(-11,0,-32)); S.add('boat2',boat(True,'#ffc46b'),(82,G+.55,46),1.8,-1.2,origin=(-11,0,-32))
    string(I,(31,Y+9,15),(39,G+21,35),2.4,'garland'); string(I,(66,G+21,35),(73,Y+10,15),2.4,'garland'); string(I,(41,G+20,36),(64,G+20,36),1.6,'garland2')
    halt(I,8,G,66,15,'SPEAKING','speaking')
    for (x,z,h,r,s) in((8,30,10,5.5,1),(97,30,10,5.5,2),(33,28,7,4,3),(71,27,7,4,4),(96,64,8,4.6,5),(14,84,8,4.6,6),(5,64,7,4.2,7)): 
        if I.top(x,z)>0: cherry(I,x,z,h,r,s)
    clearfor(I,[(-26,12),(-14,13),(0,13),(14,13),(26,12)]); flora(I,.26,fd=.14); fluff(I,.8); ivy(I,34); put(I,S,'speaking',suncol=(1.3,.8,.7),sky=(.5,.48,.80))
# ------------------------------------------------------------------ utsav
def stall(I,x,y,z,c1='w_pink',c2='w_white',goods=('f_mari','f_pink')):
    I.box(x,y,z,x+6,y+1.4,z+3,'plank_cherrywood'); I.box(x-.2,y+1.4,z-.2,x+6.2,y+1.6,z+3.3,'plank_painted')
    for a in(0,5.75): 
        for b in(-2,2.9): I.box(x+a,y,z+b,x+a+.25,y+5,z+b+.25,'plank_painted')
    I.box(x,y,z-2.4,x+6,y+5,z-2.1,c1)
    for k in range(6):
        for q in range(4): I.box(x+k,y+5.4-q*.34,z-2.2+q*1.7,x+k+1,y+5.7-q*.34,z-.5+q*1.7,c1 if k%2==0 else c2)
        I.box(x+k,y+3.9,z+4.4,x+k+1,y+4.5,z+4.55,c1 if k%2==0 else c2)
    for k in range(5): I.box(x+.4+k*1.1,y+1.6,z+1.4,x+1.2+k*1.1,y+2.3,z+2.4,['fl_mari','fl_rose','fl_yellow','fl_pink','fl_white'][(k+int(x))%5])
    I.box(x+2.7,y+3.9,z+.8,x+3.3,y+4.5,z+1.4,'glow',glow=3); I.lamp(x+3,y+3.4,z+1.6,'#ffc27a',6,1.6); I.noflora[int(x)-1:int(x)+8,int(z)-3:int(z)+6]=True
def bulbs(I,a,b,sag=1.6,n=None,cols=('glow','glowpink','glowblue')):
    a=np.array(a,float); b=np.array(b,float); n=n or int(np.linalg.norm(b-a)/1.3); p=[a+(b-a)*k/n-np.array((0,4*sag*(k/n)*(1-k/n),0)) for k in range(n+1)]
    for q,r in zip(p,p[1:]): I.quad(q-np.array((0,.05,0)),r-q,(0,.09,0),'charcoal',0,(0,0,16,2),0,0,(0,0,1))
    for i,q in enumerate(p[1:-1]): c=cols[i%len(cols)]; I.box(q[0]-.16,q[1]-.42,q[2]-.16,q[0]+.16,q[1]-.06,q[2]+.16,c,glow=3,occ=False); (I.lamp(q[0],q[1]-.8,q[2],{'glow':'#ffc877','glowpink':'#ff8ac0','glowblue':'#8fe0ff'}[c],5,.55) if i%3==1 else None)
def utsav():
    G=32; I=Isl(120,100,100,'utsav'); S=Set(); T=72.5
    def hf(X,Z,e): return (9*np.exp(-(((X-60)/40)**2+((Z-6)/6)**2)))*np.clip(e*6,0,1)+.7*fbm(X/12,Z/12,2)*ss(20,12,Z)
    island(I,60,50,54,44,G,24,hf,seed=91,edge=.20)
    for x in range(12,108):
        for z in range(18,66):
            if I.hm[x,z]>=0 and I.edge[x,z]>.08: 
                q=noise(x/7,z/7,4); I.b[x,G+1:G+4,z]=0; I.b[x,G,z]=ID['pave' if (x//4+z//4)%2 else 'path'] if q>-.35 or z>50 else ID['grass']; I.t[x,G,z]=0 if I.b[x,G,z]!=ID['grass'] else GRASS[5]; I.hm[x,z]=G; I.noflora[x,z]=I.b[x,G,z]!=ID['grass']
    lay(I,'utsav')
    # stage with the name in lights
    sx0,sx1,sz=24,72,24; I.fill(sx0,G+1,sz-8,sx1,G+4,sz+8,'darkbrick'); I.fill(sx0,G+4,sz-8,sx1,G+5,sz+8,'plank_cherrywood')
    for x in range(sx0,sx1): I.box(x,G+4.3,sz+8,x+1,G+5,sz+8.3,'gold'); I.box(x+.3,G+2.4,sz+8,x+.7,G+2.8,sz+8.2,['glow','glowpink'][x%2],glow=3)
    for x in(sx0,sx0+1,sx1-2,sx1-1): I.fill(x,G+5,sz-7,x+1,G+20,sz-5,'white')
    I.fill(sx0-1,G+20,sz-8,sx1+1,G+34,sz-5,'navy'); I.box(sx0-1.3,G+33.7,sz-8.3,sx1+1.3,G+34.5,sz-4.6,'gold'); I.box(sx0-1.3,G+19.5,sz-8.3,sx1+1.3,G+20.3,sz-4.6,'gold')
    for k,x in enumerate(np.arange(sx0+2,sx1-2,.8)): I.box(x,G+5,sz-7.4+(k%2)*.3,x+.8,G+20,sz-6.9+(k%2)*.3,'maroon' if k%2 else 'red',tint('#ffb0cc'))
    for x in np.arange(sx0+2,sx1-2,1.6): q=((x+.8)-(sx0+sx1)/2)/22; I.box(x,G+20-1.4-3.6*q*q,sz-6.4,x+1.6,G+20,sz-5.8,'pink')
    def sign(s,xc,y,px,tex,lt):
        w=textw(s)*px; x=xc-w/2
        for q in s:
            gl=PXF[q]
            for r,row in enumerate(gl):
                k=0
                while k<len(row):
                    if row[k]=='#':
                        j=k
                        while j<len(row) and row[j]=='#': j+=1
                        I.box(x+k*px,y+(9-r)*px,sz-5,x+j*px,y+(10-r)*px,sz-4.5,tex,glow=3,occ=False); k=j
                    else: k+=1
            x+=(len(gl[0])+1)*px
        for k in range(5): I.lamp(xc-w/2+w*(k+.5)/5,y+5*px,sz-2.6,lt,9,1.3)
    sign('UTSAV',48,G+21.4,.98,'lamp','#ffe0b0')
    for x in np.arange(sx0-.6,sx1+.6,1.3):
        for yy in(G+20.7,G+33): I.box(x,yy,sz-4.7,x+.4,yy+.4,sz-4.35,['glow','glowpink','glowblue'][int(x)%3],glow=3)
    for (x,c) in((30,'#ff9ac8'),(48,'#ffe0a0'),(66,'#9fe6ff')): I.lamp(x,G+16,sz+3,c,14,2.2)
    # the wheel and its frame
    wx,wz=92,28; hub=G+21.5
    for z in(wz-3.2,wz+3.2):
        for s in(-1,1):
            for k in np.arange(0,1.001,.02): x=wx+s*11*(1-k); y=G+1+(hub-G-1)*k; I.box(x-.45,y-.3,z-.35,x+.45,y+.4,z+.35,'white' if int(k*12)%2 else 'pink',occ=k%.04<.02)
    I.box(wx-.8,hub-.8,wz-3.6,wx+.8,hub+.8,wz+3.6,'gold')
    for x in range(wx-15,wx+16):
        for z in range(wz-6,wz+8):
            if I.ok(x,G,z) and I.hm[x,z]>=0 and I.edge[x,z]>.05: I.b[x,G,z]=ID['whitebrick'] if max(abs(x-wx)/15,abs(z-wz)/7)>.86 else ID['pave']; I.noflora[x,z]=True
    S.add('wheel',wheel(),(wx,hub,wz),5.0,0,origin=(-56,-56,-5)); 
    for i in range(3): S.add('gon%d'%i,gondola(i),(0,0,0),3.4,0,origin=(-9,-22,-8))
    S.add('carousel',carousel(),(16,G+1,46),5.0)
    for i,(x,z,a,b) in enumerate(((30,48,'w_pink','w_white'),(39,48,'w_yellow','w_white'),(48,48,'w_blue','w_white'),(57,48,'w_orange','w_white'),(66,48,'w_pink','w_yellow'))): stall(I,x,G+1,z,a,b)
    poles=[(26,58),(44,60),(62,60),(80,58),(98,54)]
    for (x,z) in poles: I.box(x-.15,G+1,z-.15,x+.15,G+12,z+.15,'plank_painted'); I.box(x-.3,G+12,z-.3,x+.3,G+12.6,z+.3,'gold')
    for (a,b),(c,d) in zip(poles,poles[1:]): bulbs(I,(a,G+12,b),(c,G+12,d),2.0)
    for (a,b) in((26,58),(80,58)): bulbs(I,(a,G+12,b),(48,G+19.4,26),3)
    bulbs(I,(98,G+12,54),(92,G+20,33),2); bulbs(I,(26,G+12,58),(16,G+17,46),1.4)
    halt(I,88,G,70,17,'UTSAV','utsav')
    lit=[]
    for (x,z,h,r,s) in((8,30,11,6,1),(112,40,11,6,2),(78,14,10,5.5,3),(20,20,9,5,4),(108,62,9,5,5),(6,62,8,4.6,6),(98,90,8,4.6,7),(76,40,8,4.6,8),(14,86,8,4.6,9),(116,28,8,4.6,10)):
        if I.top(x,z)>0: 
            cherry(I,x,z,h,r,s,puffs=7 if h>9 else 6)
            for k in range(4): a=k*1.57+s; X,Z=x+math.cos(a)*r*.62,z+math.sin(a)*r*.62; y=I.top(x,z,False)-r*.9; y=G+h*.62; I.box(X-.3,y-1.1,Z-.3,X+.3,y-.3,Z+.3,['glow','glowpink'][k%2],glow=3); I.lamp(X,y-1.4,Z,['#ffc877','#ff8ac0'][k%2],6,1.1)
    S.add('lant',lantern('#ffb867'),(0,0,0),2.2,0,origin=(-7,-10,-7)); S.add('lant2',lantern(PK2),(0,0,0),2.2,0,origin=(-7,-10,-7))
    clearfor(I,[(-30,11),(-20,12),(-10,12),(0,13),(10,12),(20,12),(30,11)]); flora(I,.22,fd=.12); fluff(I,.8); ivy(I,40); ores(I,['amethyst','rosequartz','glowpink'],.006); put(I,S,'utsav',suncol=(.35,.4,.7),sky=(.26,.28,.60))
if __name__=='__main__':
    for n in sys.argv[1:]: t=time.time(); globals()[n](); print(n,round(time.time()-t,1),'s')
