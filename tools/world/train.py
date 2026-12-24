"""The Blossom Express: navy and gold engine, blossom and cream coaches. Runs towards +x. Sixteenth scale."""
from vox import *
from cast import part
NV,NV2,GD,CR,PK,PK2,BK,RD,WH='#153f7c','#2257a4','#efb236','#fff3e0','#f8b9cf','#f093b4','#2d3040','#e2574f','#ffffff'
def wheels(m,xs,r,z0,z1,c=RD):
    for x in xs:
        for z in(z0,z1): m.cyl(2,x,r,r,z,z+3,c); m.cyl(2,x,r,r-1.6,z-.0,z+3,c); 
        for z in(z0,z1+2): m.cyl(2,x,r,r,z,z+1,BK,inner=r-1.7); m.cyl(2,x,r,1.6,z,z+1,GD)
def loco():
    m=Micro(92,58,38,'loco'); c=19
    m.box(4,9,5,86,13,33,BK); m.box(4,12,5,86,13.4,33,GD); wheels(m,(22,36),8,3,32); wheels(m,(54,66,78),6,3,32)
    m.cyl(0,24,c,10.6,34,84,NV); m.cyl(0,24,c,11.2,36,38,GD); m.cyl(0,24,c,11.2,52,54,GD); m.cyl(0,24,c,11.2,68,70,GD); m.cyl(0,24,c,11.4,80,85,NV2); m.cyl(0,24,c,11.4,84,86,GD); m.cyl(0,24,c,9.4,85,87,NV); m.cyl(0,24,c,2.6,86,88.4,GD)
    # chimney, dome, bell
    m.cyl(1,75,c,3.6,33,42,BK); m.cyl(1,75,c,4.6,41,44,BK,5.6); m.cyl(1,75,c,5.8,44,46,GD); m.cyl(1,75,c,3.4,44,47,None); m.cyl(1,75,c,4.2,34,35.4,GD)
    m.cyl(1,60,c,4.6,33,38,GD); m.ball(60,38,c,4.4,GD); m.box(46,34,17,48,40,18.4,BK); m.box(46,34,19.6,48,40,21,BK); m.box(45,39,16,49,41,22,BK); m.ball(47,36.6,c,2.2,GD)
    # lamp
    m.box(82,34,16,88,41,22,BK); m.box(87,35,17,89,40,21,'#fff2bf'); m.box(81.4,41,15.4,88.4,42,22.6,GD); m.glow('#fff2bf',3)
    # cab
    m.box(4,13,5,32,46,33,NV); m.box(6,14,7,30,46,31,None); m.box(4,13,7,30,15,31,'#8a5a3a'); m.box(4,29,4,32,31,34,GD)
    for z in(5,32): m.box(8,32,z,17,43,z+1,None); m.box(19,32,z,28,43,z+1,None); m.box(9,16,z+(0 if z<9 else 0),27,28,z+1,NV2); m.box(9,16,z,27,17,z+1,GD); m.box(9,27,z,27,28,z+1,GD); m.box(9,16,z,10,28,z+1,GD); m.box(26,16,z,27,28,z+1,GD)
    m.box(30,32,8,32,42,14,None); m.box(30,32,24,32,42,30,None); m.box(4,32,8,6,43,30,None)
    m.box(1,46,2,35,49,36,PK); m.box(1,46,2,35,47,36,PK2); m.box(3,49,5,33,51,33,PK); m.box(8,51,10,28,52.4,28,PK); 
    # running boards, cowcatcher, buffers
    m.box(34,14,4,84,16,8,GD); m.box(34,14,30,84,16,34,GD); 
    for k in range(6): m.box(86,3+k*1.6,7+k*.9,91-k*.9,4.6+k*1.6,31-k*.9,RD if k%2==0 else CR)
    for z in(9,26): m.box(86,11,z,90,14,z+3,GD)
    for z in(6,31): m.box(24,7,z,58,9,z+1.4,GD)
    # a wreath of blossom round the smokebox
    r=rng('wreath')
    for k in range(46):
        a=k/46*6.283; y=24+math.sin(a)*12.4; z=c+math.cos(a)*12.4; s=r.uniform(1,2.2); m.box(80+r.uniform(-1.4,1.4),y-s,z-s,83+r.uniform(-1,1.6),y+s,z+s,['#ffd3e4','#f9b1cc','#ffffff','#8fc786','#f390b6'][int(r.integers(0,5))])
    return m
def coach(name,main,trim,roof,seed=1,open_=False):
    m=Micro(94,54,38,name); m.box(2,9,5,92,13,33,BK); m.box(2,12,5,92,13.4,33,GD); wheels(m,(16,28),6,3,32); wheels(m,(66,78),6,3,32); m.box(0,9,16,2,12,22,GD); m.box(92,9,16,94,12,22,GD)
    m.box(4,13,5,90,44,33,main); m.box(5,14,6,89,44,32,'#f3d9bd'); m.box(6,15,7,88,44,31,None); m.box(4,13,7,88,15,31,'#b9825a')
    m.box(4,24,4.4,90,26,5.4,GD); m.box(4,24,32.6,90,26,33.6,GD); m.box(4,24,5,90,26,33,GD) if False else None
    for z in(5,32): m.box(4,13,z,90,15,z+1,trim); m.box(4,42,z,90,44,z+1,trim); m.box(4,24,z,90,26,z+1,GD)
    for k in range(5):
        x=9+k*16.2
        for z in(5,32): 
            m.box(x,28,z,x+11,41,z+1,None) 
            m.box(x-1,27,z,x+12,28,z+1,CR); m.box(x-1,41,z,x+12,42,z+1,CR); m.box(x-1,27,z,x,42,z+1,CR); m.box(x+11,27,z,x+12,42,z+1,CR)
        m.box(x+1,16,z,x+10,22,z+1,trim)
    for k in range(5): 
        x=9+k*16.2; m.box(x+1,15,9,x+4,24,16,'#c96f6a'); m.box(x+1,15,22,x+4,24,29,'#c96f6a'); m.box(x+1,15,9,x+9,19,16,'#de8a82'); m.box(x+1,15,22,x+9,19,29,'#de8a82')
    for x in(4,88): m.box(x,18,14,x+2,40,24,None); 
    m.box(1,44,2,93,46,36,roof); m.box(1,46,4,93,48,34,roof); m.box(2,48,8,92,50,30,roof); m.box(3,50,13,91,51.4,25,roof); m.box(1,44,2,93,45,36,trim)
    for x in np.arange(3,92,4): m.box(x,42.4,2,x+2,44,3,CR); m.box(x,42.4,35,x+2,44,36,CR)
    m.box(44,40,17,50,44,21,'#fff0c4'); m.glow('#fff0c4',2)
    r=rng(name)                                                    # window-box flowers and blossom along the eaves
    for k in range(5):
        for z,o in((4,-1),(33,0)):
            x=9+k*16.2
            for q in range(9): m.box(x+q*1.2,25.6+r.uniform(0,.8),z-.2+o*.6,x+q*1.2+1.5,27.4+r.uniform(0,1.6),z+1.6+o*.2,['#ffd3e4','#f9b1cc','#ffffff','#8fc786','#8fc786'][int(r.integers(0,5))])
    return m
def tender():
    m=Micro(50,40,38,'tender'); m.box(2,9,5,48,13,33,BK); m.box(2,12,5,48,13.4,33,GD); wheels(m,(13,37),6,3,32); m.box(3,13,5,47,30,33,NV); m.box(6,18,8,44,30,30,None); m.box(3,29,4.4,47,31,33.6,GD); m.box(6,29,8,44,31.4,30,None); m.box(0,9,16,2,12,22,GD); m.box(48,9,16,50,12,22,GD)
    for z in(5,32): m.box(8,16,z,42,27,z+1,NV2); m.box(8,16,z,42,17,z+1,GD); m.box(8,26,z,42,27,z+1,GD); m.box(8,16,z,9,27,z+1,GD); m.box(41,16,z,42,27,z+1,GD)
    r=rng('coal')                                                  # it burns nothing but blossom
    for _ in range(170): x=r.uniform(7,42); z=r.uniform(9,28); y=17+r.uniform(0,1)*13*(1-abs(x-25)/26); s=r.uniform(1.4,3); m.box(x-s,y,z-s,x+s,y+s*1.6,z+s,['#ffd3e4','#f9b1cc','#f7a3c2','#ffe9f1','#f390b6'][int(r.integers(0,5))])
    return m
if __name__=='__main__':
    S=(-.45,.6,.66); P=[]
    for n,m in(('loco',loco()),('tender',tender()),('coachA',coach('cA',PK,PK2,NV2,1)),('coachB',coach('cB',CR,PK,PK2,2))): P.append((n,(0,0,0),m.faces(sun=S,origin=(-m.W/2,0,-m.D/2),rays=48,mx=10),None))
    pack('train',P); packtex()
