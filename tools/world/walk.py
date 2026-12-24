"""Five little stops along a straight line: pick, pay, prepare, compete, keep it."""
from isl_b import *
XS=[48,84,120,156,192]
def certeasel():
    """a certificate the size of a door, on a wooden easel"""
    W,H=100,70; m=Micro(W+10,H+40,28,'certeasel'); wd,wd2='#b9824e','#9a6638'
    for s in(0,1): line(m,(18 if s else W-8,0,24),(44 if s else W-34,H+36,4),1.9,wd)
    line(m,(W/2+5,0,2),(W/2+5,H+32,5),1.7,wd2); m.box(2,20,14,W+8,25,24,wd)
    m.box(3,25,14,W+7,25+H+4,18,'#c8922e'); m.box(6,28,17,W+4,25+H+1,19,'#fffaf0'); m.box(9,31,18,W+1,33,20,'#1d4a8a'); m.box(9,25+H-4,18,W+1,25+H-2,20,'#1d4a8a'); m.box(9,31,18,11,25+H-2,20,'#1d4a8a'); m.box(W-1,31,18,W+1,25+H-2,20,'#1d4a8a')
    c=W/2+5; m.box(c-24,25+H-18,18,c+24,25+H-12,20,'#12284f'); m.box(c-30,25+H-26,18,c+30,25+H-24,20,'#9fb4d6'); m.box(c-20,25+H-36,18,c+20,25+H-31,20,'#c8922e')
    for k in range(3): m.box(c-32+k*4,25+H-43-k*4,18,c+32-k*4,25+H-41-k*4,20,'#b9c6de')
    m.cyl(2,c+28,42,9,18,21,'#f3b73c'); m.cyl(2,c+28,42,6,20,22,'#ffdf8a'); m.box(c+22,28,18,c+26,36,20,'#b8285f'); m.box(c+30,28,18,c+34,36,20,'#b8285f'); m.box(c-34,40,18,c-10,41,20,'#12284f')
    return m
def digit(I,n,x,y,z):
    I.box(x-1.5,y+1.6,z,x+1.5,y+4.8,z+.35,'yellow',tint('#ffe27a')); I.box(x-1.62,y+1.48,z-.05,x+1.62,y+1.6,z+.4,'charcoal'); I.box(x-1.62,y+4.8,z-.05,x+1.62,y+4.92,z+.4,'charcoal'); I.box(x-.2,y,z+.05,x+.2,y+1.5,z+.3,'charcoal'); text(I,str(n),x,y+2.1,z+.35,.23,'charcoal',tint('#30323c'))
def laptop(I,x,y,z): I.box(x,y,z,x+1.6,y+.1,z+1.1,'palegrey'); I.box(x+.15,y+.1,z+.15,x+1.45,y+.14,z+.7,'charcoal'); I.box(x,y+.1,z+1.02,x+1.6,y+1.15,z+1.12,'palegrey')
def screen(I,x,y,z,c='windowblue'): I.box(x,y,z,x+1.7,y+.1,z+1.2,'palegrey'); I.box(x,y+.1,z,x+1.7,y+1.25,z+.1,'palegrey'); I.box(x+.1,y+.22,z+.1,x+1.6,y+1.15,z+.14,c,glow=2); I.box(x+.15,y+.1,z+.4,x+1.55,y+.14,z+.9,'charcoal')
def coins(I,x,y,z,n): [I.box(x-.55+(k%2)*.08,y+k*.22,z-.55+(k%3)*.05,x+.55+(k%2)*.08,y+k*.22+.18,z+.55+(k%3)*.05,'gold') for k in range(n)]
RUP=['#######','....##.','#######','....##.','#####..','.##....','..##...','...##..','....##.']
def walk():
    G=20; I=Isl(240,64,46,'walk'); S=Set(); T=30.5; Y=G+1
    def hf(X,Z,e): return (6.5*np.exp(-(((Z-3)/6)**2))*(.75+.7*fbm(X/15,Z/9,3)))+.8*fbm(X/12,Z/10,2)*ss(18,10,Z)
    island(I,120,21,520,23.5,G,15,hf,seed=7,edge=.10); I.meta['xr']=(0,240)
    P=np.stack([np.arange(-1,242,.5),np.full(486,G+1.32),np.full(486,T)],1); track_ground(I,[(p[0],p[2],p[1]) for p in P if 0<=p[0]<206],G); rails(I,P,0,206)
    for i,c in enumerate(XS):                                                            # a platform for each stop
        I.fill(c-10,G+1,20,c+10,G+2,27,'pave'); I.box(c-10,G+2,26.1,c+10,G+2.06,26.4,'yellow'); I.box(c-10,G+1.8,27,c+10,G+2,27.12,'white'); I.noflora[c-11:c+12,8:28]=True
        for x in range(c-10,c+10):
            for z in range(9,20): 
                if I.hm[x,z]>=0 and I.hm[x,z]>G+2 and z>11: I.b[x,G+2:,z]=0; I.b[x,G+1,z]=ID['grass']; I.t[x,G+1,z]=GRASS[4]
        digit(I,i+1,c-12.4,I.top(c-13,26)+1,25.6); lamppost(I,c+8.6,G+2,24.6,3.2); lamppost(I,c-9.8,G+2,24.6,3.2)
    Y=G+2
    # 1. pick: the big board, and somewhere to buy a ticket
    c=XS[0]; x0,x1=c-7,c+8
    for a in(x0+.6,x1-1.2): I.box(a,Y,20.4,a+.6,Y+4,21,'navy')
    I.box(x0,Y+3.2,20.2,x1,Y+11.4,21,'navy'); I.box(x0-.3,Y+11.3,19.9,x1+.3,Y+11.8,21.3,'gold'); I.box(x0-.3,Y+2.9,19.9,x1+.3,Y+3.3,21.3,'gold'); I.box(x0+.4,Y+3.7,21,x1-.4,Y+10.9,21.06,'charcoal',tint('#2a2c52')); q=rng('dep')
    for r in range(8):
        yy=Y+10.1-r*.82; I.box(x0+.8,yy,21.06,x0+1.6,yy+.4,21.14,'glowpink',glow=2); w=float(q.uniform(4.2,7.6)); a=x0+2.1
        while w>.5: k=min(w,float(q.uniform(.9,2.1))); I.box(a,yy,21.06,a+k,yy+.4,21.14,'glow',glow=3); a+=k+.3; w-=k+.3
        I.box(x1-3.6,yy,21.06,x1-2.4,yy+.4,21.14,'glow',glow=2); I.box(x1-1.9,yy,21.06,x1-.9,yy+.4,21.14,'glowblue',glow=2)
    I.lamp(c,Y+7,23,'#ffc06a',9,1.1); bench(I,c+4,Y,23.4); bench(I,c-6,Y,23.4)
    # 2. pay: a booking hut with coins on the counter
    c=XS[1]; a,b,z0,z1=c-6,c+6,13,21; I.fill(a,G+1,z0,b,Y,z1,'stonebrick'); I.fill(a,Y,z0,b,Y+6,z1,'plaster',tint('#ffe9ee')); I.box(a-.15,Y+5.7,z0-.15,b+.15,Y+6.05,z1+.15,'plank_painted')
    for x in(a,b-1): I.box(x-.05,Y,z1-1,x+1.05,Y+6,z1+.12,'navy')
    I.box(a+1.6,Y+1.6,z1-.1,b-1.6,Y+4.6,z1+.1,'windowwarm',glow=2); I.box(a+1.2,Y+1.3,z1-.2,b-1.2,Y+1.65,z1+1.3,'plank_cherrywood')
    for x in range(a+1,b-1,1):
        for k in range(3): I.box(x,Y+5.5-k*.34,z1+k*.95,x+1,Y+5.8-k*.34,z1+(k+1)*.95,'w_blue' if x%2 else 'w_white')
        I.box(x,Y+4.35,z1+2.72,x+1,Y+4.85,z1+2.86,'w_blue' if x%2 else 'w_white')
    gable(I,a,z0,b,z1,Y+6,'tinblue',over=1,axis='x',end='plaster',ridge='plank_painted'); I.box(c-2.2,Y+6.4,z1-.6,c+2.2,Y+11.2,z1+.3,'navy'); I.box(c-2.4,Y+11,z1-.8,c+2.4,Y+11.4,z1+.5,'gold'); bitmap(I,RUP,c,Y+6.9,z1+.3,.44,'glow',0); I.lamp(c,Y+8,z1+2,'#ffc877',7,1.0)
    coins(I,a+2.6,Y+1.65,z1+.7,7); coins(I,a+4.2,Y+1.65,z1+.7,4); coins(I,b-2.8,Y+1.65,z1+.7,9); coins(I,b+2,Y,23.6,12); coins(I,b+3.3,Y,24.3,7)
    # 3. prepare: an open-air library and a red letter box
    c=XS[2]
    for i,(x,h) in enumerate([(c-8,5),(c-4,6),(c,5),(c+4,6)]):
        for k in range(h): [I.set(x+j,Y+k,17,['shelf','shelf2','shelf3'][(k+j+i)%3]) for j in range(3)]
        I.box(x-.2,Y+h,16.8,x+3.2,Y+h+.3,18.2,'plank_painted'); I.box(x-.2,Y,16.8,x,Y+h,18.2,'plank_painted'); I.box(x+3,Y,16.8,x+3.2,Y+h,18.2,'plank_painted')
        [I.cross(x+j,Y+h+.3,17,['f_pink','f_white','f_mari'][(j+i)%3],w=11,h=11) for j in(0,2)]
    I.box(c-5,Y+1.2,21,c+3,Y+1.45,23.4,'plank_cherrywood')
    for x in(c-4.7,c+2.4): [I.box(x,Y,z,x+.3,Y+1.2,z+.3,'plank_teak') for z in(21.2,22.9)]
    for k,(x,t) in enumerate(((c-4.4,'w_red'),(c-4.3,'w_blue'),(c-4.45,'w_yellow'),(c+1.2,'w_green'),(c+1.3,'w_pink'))): y=Y+1.45+(k if k<3 else k-3)*.3; I.box(x,y,21.7,x+1.4,y+.3,22.8,t); I.box(x+.05,y+.06,22.8,x+1.35,y+.24,22.84,'white')
    x=c+8.2; I.box(x-1,Y,20.6,x+1,Y+.5,22.6,'charcoal'); I.box(x-.85,Y+.5,20.75,x+.85,Y+3.4,22.45,'red'); I.box(x-1.05,Y+3.4,20.55,x+1.05,Y+3.75,22.65,'maroon'); I.box(x-.7,Y+3.75,20.9,x+.7,Y+4.1,22.3,'red'); I.box(x-.6,Y+2.7,22.45,x+.6,Y+2.9,22.5,'charcoal'); I.box(x-.5,Y+1.4,22.45,x+.5,Y+2.2,22.49,'white')
    # 4. compete: desks, screens and a lot of bunting
    c=XS[3]; I.fill(c-9,Y,13,c+9,Y+1,21,'darkbrick'); 
    for x in range(c-9,c+9): I.box(x,Y+.7,21,x+1,Y+1,21.3,'gold')
    for x in(c-9,c+8): I.fill(x,Y+1,15,x+1,Y+10,16,'white'); I.box(x-.2,Y+9.8,14.8,x+1.2,Y+10.4,16.2,'gold')
    I.fill(c-9,Y+10,14,c+9,Y+13,16,'navy'); I.box(c-9.3,Y+12.8,13.7,c+9.3,Y+13.3,16.3,'gold'); I.box(c-9.3,Y+9.8,13.7,c+9.3,Y+10.2,16.3,'gold')
    for k,x in enumerate(np.arange(c-8,c+8,1.0)): I.box(x,Y+1,14.2+(k%2)*.3,x+1,Y+10,14.7+(k%2)*.3,'teal' if k%2 else 'blue')
    for k in range(9): I.box(c-8.4+k*2,Y+11.2,16,c-7.8+k*2,Y+11.8,16.3,['glow','glowpink','glowblue'][k%3],glow=3)
    for k,x in enumerate((c-7,c-2,c+3)): I.box(x,Y+2.3,17.6,x+3.6,Y+2.55,19.6,'plank_birch'); [I.box(x+a,Y+1,b,x+a+.25,Y+2.3,b+.25,'charcoal') for a in(.1,3.2) for b in(17.7,19.2)]; screen(I,x+1,Y+2.55,18,['windowblue','glowpink','glow'][k]); I.lamp(x+1.8,Y+3.4,19.6,['#8fd8ff','#ff9ac8','#ffd08a'][k],5,1.1)
    # 5. keep it: a podium, a certificate and the end of the line
    c=XS[4]
    for (x,h,t) in((c-8,1.6,'cream'),(c-4,2.6,'white'),(c,1.0,'cream')): I.box(x,Y,17,x+4,Y+h,21,t); I.box(x-.05,Y+h-.3,16.95,x+4.05,Y+h,21.05,'gold')
    text(I,'1',c-2,Y+.5,21,.17,'navy'); text(I,'2',c-6,Y+.25,21,.12,'navy'); text(I,'3',c+2,Y+.05,21,.09,'navy')
    S.add('cert',certeasel(),(c+7.0,Y,19.6),1.62,-.16,rays=36)
    x=206; I.box(x,G+1,T-2.2,x+1.4,G+2,T+2.2,'plank_teak'); I.box(x+.2,G+2,T-1.9,x+1.1,G+3.6,T-1.3,'plank_teak'); I.box(x+.2,G+2,T+1.3,x+1.1,G+3.6,T+1.9,'plank_teak'); I.box(x-.1,G+2.7,T-2.3,x+.5,G+3.7,T+2.3,'red'); [I.box(x-.14,G+2.7,z,x+.52,G+3.7,z+.7,'white') for z in(T-1.6,T-.2,T+1.2)]
    # between the stops
    for x in range(8,240,12):
        h=I.top(x,9)+1; I.box(x+.35,h,9.35,x+.65,G+15,9.65,'plank_teak'); I.box(x-1,G+13.6,9.4,x+2,G+13.9,9.6,'plank_teak')
        if x+12<240: [string(I,(x+.5+d,G+13.9,9.5),(x+12.5+d,G+13.9,9.5),.6,'charcoal',h=.06) for d in(-1.2,1.2)]
    for i,(x,z,h,r) in enumerate(((10,18,11,6.5),(27,13,12,7),(30,24,8,4.4),(66,14,13,7),(70,24,7,4),(101,13,11,6.4),(104,24,8,4.2),(138,14,13,7.2),(140,25,7,4),(172,14,11,6.4),(176,24,8,4.2),(212,12,13,7),(225,15,11,6.4),(234,20,10,6),(0,12,10,6))): cherry(I,x,z,h,r,i+1,puffs=7)
    for (x,z,h) in((20,8,10),(36,6,9),(60,6,10),(75,7,9),(94,6,10),(110,6,9),(131,6,10),(146,6,9),(166,6,10),(182,6,9),(202,7,10),(216,6,11),(229,7,9)): pine(I,x,z,h)
    for (x,z) in((22,38),(63,39),(97,37),(133,39),(170,38),(205,39),(232,37)): bush(I,x,z,1.4,'leaf_cherry' if x%2 else 'leaf_bush',PINKS[1] if x%2 else None)
    for (x,z) in((40,40),(88,41),(112,40),(150,41),(186,40)): rock(I,x,I.top(x,z),z,1.2)
    for a in(15,60,96,132,168): fence(I,[(a,35),(a+17,35)])
    for a,b in zip(XS,XS[1:]): string(I,(a+9,G+5.4,25),(a+18,G+9,20),1.0); string(I,(b-9.4,G+5.4,25),(b-18,G+9,20),1.0)
    flora(I,.36,fd=.15); fluff(I,.85); ivy(I,60); ores(I,['amethyst','topaz','cyanite','rosequartz'],.004); put(I,S,'walk',dict(xs=XS,G=G,T=T),rays=40)
if __name__=='__main__': t=time.time(); walk(); print('walk',round(time.time()-t,1),'s')
