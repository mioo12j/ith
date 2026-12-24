"""The cast, sculpted from Inspire Talent Hub's own characters. Everyone faces +z. One voxel = 1/16 block."""
from vox import *
def part(m,origin,sun=(-.45,.6,.66)): return m.faces(sun=sun,origin=origin,rays=64)
def save(name,parts,extra=None):
    """parts: (name, pivot in sixteenths, Micro, origin of the grid in sixteenths)"""
    out=[]
    for n,pv,m,o in parts: out.append((n,[v/16 for v in pv],part(m,o),None))
    pack(name,out,extra)
AMB,AMB2,BLK,WHT='#f0a51e','#c97a12','#1d1620','#ffffff'
def eye(m,x,y,z,w,h,look=0,lash=None,ring=None):
    """big storybook eye on the +z face at depth z: white, amber iris, black pupil, a glint"""
    m.box(x,y,z,x+w,y+h,z+1,WHT)
    if ring: m.box(x-1,y-1,z,x+w+1,y,z+1,ring); m.box(x-1,y+h,z,x+w+1,y+h+1,z+1,ring); m.box(x-1,y,z,x,y+h,z+1,ring); m.box(x+w,y,z,x+w+1,y+h,z+1,ring)
    iw=max(3,w-2); ix=x+(w-iw)//2+look; m.box(ix,y,z,ix+iw,y+h-1,z+1,AMB); m.box(ix,y,z,ix+iw,y+1,z+1,AMB2); m.box(ix+1,y+1,z,ix+iw-1+(iw>4)*0,y+h-1,z+1,BLK); m.box(ix+iw-2,y+h-3,z,ix+iw-1,y+h-1,z+1,WHT)
    if lash: m.box(x-1,y+h,z,x+w+1,y+h+1,z+1,lash)
def lids(eyes,c,z,d=1):
    """closed eyes, shown only for a blink"""
    x0=min(e[0] for e in eyes)-1; y0=min(e[1] for e in eyes)-1; x1=max(e[0]+e[2] for e in eyes)+1; y1=max(e[1]+e[3] for e in eyes)+1; m=Micro(x1-x0,y1-y0,d,'lid')
    for (x,y,w,h) in eyes: m.box(x-x0,y-y0,0,x+w-x0,y+h-y0,d,c); m.box(x-x0,y-y0+h//2-1,0,x+w-x0,y-y0+h//2,d,BLK)
    return m,(x0,y0,z)
def pip():
    P,P2,P3,CR,PK,TL,TL2,GD='#8a3fd1','#a35be3','#4b1f7e','#ffe9d2','#f6a9a4','#1f8f86','#2fae9f','#f0b429'
    H=Micro(30,40,28,'pip.h'); H.sup(15,13,13,11.5,9.5,10.5,P,3.4); H.sup(15,8.5,21,6.6,4.6,6.2,CR,3.0); H.sup(7.5,8,17,4.2,4.4,6.5,CR,3); H.sup(22.5,8,17,4.2,4.4,6.5,CR,3); H.sup(4.6,9,13,2.6,3.2,6,P2,2.6); H.sup(25.4,9,13,2.6,3.2,6,P2,2.6)
    H.box(13,10,26,17,13,28,BLK); H.box(14,12,27,15,13,28,'#5b4a66'); H.box(11,5,25,19,8,27,'#7d1f2b'); H.box(12,5,25,18,6,28,'#f2747a'); H.box(10,8,25,20,9,27,CR)
    eye(H,6,12,23,6,8,1,P3); eye(H,18,12,23,6,8,-1,P3); H.box(6,22,22,12,24,24,P3); H.box(18,22,22,24,24,24,P3)
    for sx in(0,1):
        for k in range(17): w=max(1,round(5.6-k*.31)); x=6.2-k*.16; q=(lambda a,b:(a,b) if sx==0 else (30-b,30-a)); a,b=q(x-w+1.2,x+w-.8); H.box(a,19+k,8,b,20+k,13.6,P if k<8 else P3); a,b=q(x-w+2.6,x+w-2.2); 
        for k in range(2,13): w=max(1,round(4.2-k*.28)); x=6.2-k*.16; a,b=q(x-w+1.2,x+w-.8); H.box(a,19+k,13,b,20+k,14.6,CR if k>5 else PK)
    H.speckle(P,[P2,'#7a35bd'],.20,1); H.box(13,21,18,17,25,21,P2); H.box(14,24,16,16,27,19,P)
    B=Micro(18,17,14,'pip.b'); B.sup(9,8,7,8,8.6,6.2,P,3); B.sup(9,8,11.6,4.6,8,2.2,CR,2.6); B.speckle(P,[P2,'#7a35bd'],.22,2)
    for k in range(17): x=2+k*.82; B.box(x,14.5-k*.85,12.4,x+3,17-k*.85,13.6,TL)
    B.box(9,6.5,13,13,10.5,14,GD); B.box(10,7.5,13,12,9.5,14,TL)
    S=Micro(8,9,5,'pip.s'); S.sup(4,4.5,2.5,4,4.6,2.6,TL,4.5); S.box(0,5,4,8,6,5,TL2); S.box(2.5,3,4,5.5,6,5,GD); S.box(3.4,4,4,4.6,5,5,TL)
    def arm(nm): a=Micro(7,15,7,nm); a.sup(3.5,8,3.5,3.2,7,3.2,P,3); a.box(0,0,0,7,6,7,None); a.sup(3.5,3.2,3.5,3.4,3.4,3.4,P3,3.2); a.speckle(P,[P2],.25,3); return a
    def leg(nm): a=Micro(8,11,11,nm); a.sup(4,8,4,3.4,5,3.4,P,3.2); a.box(0,0,0,8,5,11,None); a.sup(4,3,5,3.8,3.4,4.9,P3,3.6); a.box(.4,0,8.6,7.6,2.4,10.6,CR); a.box(2.6,0,9.6,3.1,2.4,11,P3); a.box(5,0,9.6,5.5,2.4,11,P3); return a
    T_=Micro(14,30,24,'pip.t'); 
    for k in range(40): q=k/39; y=2+q*24; z=20-math.sin(q*2.5)*14; r=2.0+4.6*math.sin(min(1,q*1.15)*math.pi*.86); T_.ball(7,y,z,r,CR if q>.66 else P)
    T_.speckle(P,[P2,'#7a35bd'],.25,4); T_.speckle(CR,['#fff6ea','#f5d9bd'],.22,5)
    ly=10; m,o=lids([(6,12,6,8),(18,12,6,8)],P,24)
    save('pip',[('body',(0,10,0),B,(-9,9,-7)),('head',(0,24,0),H,(-15,23,-13)),('lids',(0,24,0),m,(o[0]-15,o[1]+23,o[2]-13)),('armL',(9,23,0),arm('pip.aL'),(7,9,-3.5)),('armR',(-9,23,0),arm('pip.aR'),(-14,9,-3.5)),('legL',(4,10,0),leg('pip.lL'),(.4,0,-4.5)),('legR',(-4,10,0),leg('pip.lR'),(-8.4,0,-4.5)),('tail',(0,12,-6),T_,(-7,8,-26)),('bag',(9,13,2),S,(5,7,2))],{'h':3.6})
def orin():
    C,C2,C3,W2,GD,GD2,TL,TL2,BR='#f6e7d3','#e6cba9','#cfa87c','#fffaf3','#f0b13a','#d08a1e','#1f8f86','#2fae9f','#6d4630'
    H=Micro(34,32,28,'orin.h'); H.sup(17,13,13,15,12,11.6,C2,2.9); H.sup(9.6,12,22,8.4,9.4,4.6,W2,2.5); H.sup(24.4,12,22,8.4,9.4,4.6,W2,2.5); H.speckle(C2,[C,C3],.35,1)
    for k in range(9): H.box(16-k*.5,14+k,23.5-k*.35,18+k*.5,15+k,26-k*.6,C2)
    eye(H,5,8,25,8,9,1,None,C3); eye(H,21,8,25,8,9,-1,None,C3)
    H.sup(17,8.4,26,2.6,3.6,2.2,GD,2.2); H.box(16,4,25,18,6,27,GD2); H.box(15.6,5.8,25,18.4,6.8,27.4,'#c84a4a')
    for sx in(0,1):
        for k in range(9): w=5.2-k*.46; x=6-k*.42; a,b=(x-w/2,x+w/2) if not sx else (34-x-w/2,34-x+w/2); H.box(a,21+k,11-w/2,b,22+k,13+w/2,GD if k>3 else C2); 
        for k in range(8): x=2.4+k*1.25; a,b=(x,x+2) if not sx else (34-x-2,34-x); H.box(a,22.6-k*.62,20+min(4,k)*.9,b,24.2-k*.62,24+min(3,k)*.7,W2 if k%2 else C)
    B=Micro(26,26,22,'orin.b'); B.sup(13,12,11,12,12.4,10,C,2.5); B.speckle(C,[W2,C2],.30,2,2); B.speckle(W2,[GD],.05,3,2)
    S=Micro(30,13,26,'orin.sc'); S.sup(15,6,13,13.6,4.2,11.6,TL,3); S.box(3,0,3,27,13,23,None) if False else None; S.speckle(TL,[TL2,'#1a7d75'],.4,4,2); 
    for k in range(13): S.box(20,0+max(0,12-13+k)*0,22,26,8,25,TL)
    Q=Micro(8,16,4,'orin.sq'); Q.box(0,0,0,7,16,3,TL); Q.speckle(TL,[TL2,'#1a7d75'],.4,5,2); Q.box(0,2,0,7,4,3,GD); Q.box(0,6,0,7,7,3,GD)
    def wing(nm,sx):
        a=Micro(9,24,16,nm); a.sup(4.5,14,8,3.8,10,7,C,2.6); a.speckle(C,[C2,W2],.35,6,2)
        for k in range(5): a.box(2,1+k*1.1,2+k*2.6,7,8+k*1.1,4+k*2.6,GD if k%2==0 else C3)
        return a
    def leg(nm): a=Micro(10,7,12,nm); a.box(3,2,2,7,7,6,GD); 
    def leg(nm):
        a=Micro(10,7,12,nm); a.box(3,2,2,7,7,6,GD)
        for k in(0,3.5,7): a.box(k,0,4,k+3,3,10,GD); a.box(k+.4,0,9.6,k+2.6,2,12,BR)
        return a
    G=Micro(6,6,17,'orin.g'); G.cyl(2,3,3,2.2,0,7,BR); G.cyl(2,3,3,2.7,6,8,GD); G.cyl(2,3,3,2.6,8,14,BR); G.cyl(2,3,3,3,13.5,17,GD); G.cyl(2,3,3,2.2,15.6,17,'#8fe0e6'); G.cyl(2,3,3,2.5,0,1.4,GD)
    m,o=lids([(5,8,8,9),(21,8,8,9)],W2,26)
    save('orin',[('body',(0,6,0),B,(-13,4,-11)),('scarf',(0,27,0),S,(-15,24,-13)),('head',(0,29,0),H,(-17,29,-13)),('lids',(0,29,0),m,(o[0]-17,o[1]+29,o[2]-13)),('tailS',(8,27,11),Q,(4,12,9)),('armL',(12,25,0),wing('orin.wL',1),(9,4,-8)),('armR',(-12,25,0),wing('orin.wR',0),(-18,4,-8)),('legL',(5,6,0),leg('orin.lL'),(1,0,-4)),('legR',(-5,6,0),leg('orin.lR'),(-11,0,-4)),('glass',(-13,14,8),G,(-16,11,6))],{'h':3.7})
def moss():
    G1,G2,G3,G4,CR,BG,BG2,BR,GD='#3fae95','#2b8f80','#5cc7a9','#1f7468','#f3e4c3','#e8d6b0','#c9ab7a','#7b4d33','#eca832'
    H=Micro(28,28,26,'moss.h'); H.sup(14,14,12,12.4,12.4,11.4,G1,3.0); H.speckle(G1,[G2,G3,G4],.34,1,3); H.sup(14,7,18,10.4,5.6,7,'#a9dcb6',3.0); H.box(9,5.2,24,15,6,26,BLK); H.box(14,6,24,17,7,26,BLK); H.box(11.4,9.4,24,12.4,10.6,26,G4); H.box(15.4,9.4,24,16.4,10.6,26,G4)
    eye(H,4,11,22,6,7,1); eye(H,18,11,22,6,7,-1)
    for k in range(8): H.box(3+k,20.2-k*.36,22,4+k,22-k*.36,24,'#26332f'); H.box(24-k,20.2-k*.36,22,25-k,22-k*.36,24,'#26332f')
    B=Micro(20,18,14,'moss.b'); B.sup(10,9,7,8.6,8.8,6,G1,3.2); B.speckle(G1,[G2,G3],.3,2,2); B.sup(10,8.6,11.4,6,8,2.4,CR,3.2)
    for y in(5,9,13): B.box(4.6,y,13,15.4,y+.8,14,'#d9c39a')
    for sx in(3.4,14.6): B.box(sx,3,12,sx+2.2,17.6,14,BR); B.box(sx,10,13,sx+2.2,12,14,GD)
    K=Micro(20,22,12,'moss.k'); K.sup(10,11,6.5,9,10,5.6,BG,3.8); K.speckle(BG,['#f4e6c6',BG2],.22,3,3); K.box(1,12,0,19,13.4,12,BR); K.box(4,2,0,6,21,1.6,BR); K.box(14,2,0,16,21,1.6,BR); K.box(8,10.6,0,12,15,1.2,GD); K.box(9,11.8,0,11,13.8,1,BR); K.cyl(0,20.4,6,1.9,2,18,'#d86a62')
    def arm(nm): a=Micro(7,15,7,nm); a.sup(3.5,8,3.5,3.1,7,3.1,G1,3.2); a.speckle(G1,[G2,G3],.35,4,2); a.sup(3.5,2.4,3.8,3.3,2.6,3.3,G3,3.4); a.box(1,0,5.6,6,1.6,7,CR); return a
    def leg(nm): a=Micro(9,12,12,nm); a.sup(4.5,7,5,4,6.4,4.2,G1,3.4); a.speckle(G1,[G2,G3],.35,5,2); a.sup(4.5,2.2,6,4.2,2.4,5.4,G2,3.8); 
    def leg(nm):
        a=Micro(9,12,12,nm); a.sup(4.5,7,5,4,6.4,4.2,G1,3.4); a.speckle(G1,[G2,G3],.35,5,2); a.sup(4.5,2.2,6,4.2,2.4,5.6,G2,3.8)
        for k in range(3): a.box(.8+k*2.6,0,10,2.8+k*2.6,2.2,12,CR)
        return a
    L=Micro(12,20,4,'moss.g'); L.cyl(2,13.4,6,6,.4,3.4,GD) if False else None
    G=np.indices((12,20,4)).astype(float)+.5; r=np.hypot(G[0]-6,G[1]-13.6); L.c[(r<=6)&(r>=4)]=L._i(GD); L.c[(r<4)&(G[2]>1)&(G[2]<3)]=L._i('#bfe8fb'); L.box(3.4,14,1,5.4,16.6,3,'#ffffff'); L.box(5,0,1,7,8,3,BR)
    X=Micro(10,12,8,'moss.x'); 
    for (x,z,h,w) in((4,3,11,3),(1,2,6,2),(7,3,7,2),(5,5,5,2),(2,5,4,2)): X.box(x,0,z,x+w,h,z+w,'#a56cf0'); X.box(x,h-1,z,x+w-1,h+1,z+w-1,'#d9b8ff'); X.box(x,0,z+w-1,x+1,h,z+w,'#c593ff')
    X.glow('#d9b8ff',1); X.glow('#a56cf0',1)
    m,o=lids([(4,11,6,7),(18,11,6,7)],G1,23)
    save('moss',[('body',(0,11,0),B,(-10,10,-7)),('pack',(0,18,-6),K,(-10,9,-17)),('head',(0,26,0),H,(-14,25,-12)),('lids',(0,26,0),m,(o[0]-14,o[1]+25,o[2]-12)),('armL',(10,25,0),arm('moss.aL'),(8,11,-3.5)),('armR',(-10,25,0),arm('moss.aR'),(-15,11,-3.5)),('legL',(4.6,11,0),leg('moss.lL'),(.2,0,-5)),('legR',(-4.6,11,0),leg('moss.lR'),(-9.2,0,-5)),('lens',(-11.5,12,1),L,(-17.5,10,2)),('gem',(11.5,13,1),X,(6.5,13,-2))],{'h':3.4})
def sol():
    Y,Y2,Y3,CR,CO,CO2,BK,TE='#f7b727','#ffd052','#e09a14','#fff0d6','#ff8a70','#f56a55','#4a434d','#1f9a94'
    B=Micro(16,22,20,'sol.b'); B.sup(8,14,11,6.6,6.6,7,Y,2.7); B.sup(8,7,8,5.4,6.6,6,Y,2.5); B.sup(8,7.5,11,4.4,6.6,4.6,CR,2.5); B.speckle(Y,[Y2,Y3],.36,1,2); B.speckle(CR,['#ffe0b8'],.3,2,2)
    for sx in(0,1): 
        f=lambda a,b:(a,b) if not sx else (16-b,16-a); a,b=f(1,2.2); B.box(a,12,12,b,18,16,BLK); B.box(a,12,12.6,b,14,15,TE); B.box(a,16,14.4,b,17.4,15.6,WHT); B.box(a,10,13,b,11.6,16,'#ff9f8a')
    B.box(4,0,4,6,2,7,BK); B.box(10,0,4,12,2,7,BK)
    K=Micro(3,3,16,'sol.k'); K.box(0,0,0,3,3,8,BK); K.box(.6,1,7,2.4,2.6,16,BK)
    def wing(nm,sx):
        w=Micro(24,5,18,nm)
        for k in range(6): L=22-k*2.4; w.box(0 if not sx else 24-L,1+k%2,k*2.8,L if not sx else 24,3+k%2,k*2.8+2.6,CO if k%2 else CO2)
        w.box(0 if not sx else 17,1,0,7 if not sx else 24,4,9,Y); return w
    T_=Micro(14,4,18,'sol.t')
    for k in range(5): T_.box(1+k*2.5,1,2-abs(2-k)*.0,3.2+k*2.5,3,17-abs(2-k)*2.6,CO if k%2 else CO2)
    E=Micro(24,16,3,'sol.e'); E.box(0,0,0,24,16,2,'#fff6e6'); E.box(0,7,0,24,9.4,2.6,TE); E.box(10.6,0,0,13.4,16,2.6,TE); E.box(7,8,1,11,12,3,'#2fb3aa'); E.box(13,8,1,17,12,3,'#2fb3aa'); E.box(10.6,7,1,13.4,10,3,'#177d78'); 
    for k in range(12): E.box(k,16-k*.62-1,1.6,k+1,16-k*.62,2.4,'#e9d6b8'); E.box(23-k,16-k*.62-1,1.6,24-k,16-k*.62,2.4,'#e9d6b8')
    save('sol',[('body',(0,10,0),B,(-8,0,-10)),('beak',(0,14,7),K,(-1.5,12.5,6)),('armL',(5,14,0),wing('sol.wL',0),(5,12,-10)),('armR',(-5,14,0),wing('sol.wR',1),(-29,12,-10)),('tail',(0,5,-5),T_,(-7,2,-21)),('mail',(0,14,21),E,(-12,0,20))],{'h':1.5})
def coon():
    A,A2,DK,W2,PK='#a39d9c','#8b8584','#4a4649','#f7f2ec','#f59a9a'
    H=Micro(24,24,22,'coon.h'); H.sup(12,10,10,11,9,9,A,3.2); H.speckle(A,['#b7b1af',A2],.3,1,2); H.sup(12,6,16,7,5,5.4,W2,3); H.box(3,8,17,10,13,19.6,DK); H.box(14,8,17,21,13,19.6,DK); H.box(10,9,18,14,17,20,W2)
    for x in(5,16): H.box(x,8.6,19,x+3,12.6,20.6,BLK); H.box(x+1.6,11,19,x+3,12.6,21,WHT)
    H.box(10.6,7.4,20,13.4,9,22,BLK); H.box(10,3.4,20,14,5.4,21.6,'#8f2a35'); H.box(10.8,3.4,20.4,13.2,4.4,22,'#ff8f8f'); H.box(3,5,17,6,7,20,PK); H.box(18,5,17,21,7,20,PK)
    for x in(1.6,16.4): H.box(x,16,8,x+6,22.6,11,DK); H.box(x+1.6,17,10.4,x+4.4,21,11.6,W2)
    B=Micro(18,14,13,'coon.b'); B.sup(9,7,6.5,7.6,7,5.8,A,3.2); B.speckle(A,['#b7b1af',A2],.3,2,2); B.sup(9,8.6,10.6,6,5.6,2.6,W2,2.4)
    def limb_(nm): a=Micro(6,12,7,nm); a.sup(3,6.6,3.4,2.8,5.6,2.9,A2,3.4); a.box(0,0,0,6,3.6,7,None); a.sup(3,2,3.6,3,2.4,3.4,DK,3.6); return a
    T_=Micro(10,32,14,'coon.t')
    for k in range(36): q=k/35; T_.ball(5,3+q*25,9-math.sin(q*2.7)*4,2.4+2.2*math.sin(min(1,q*1.2)*2.7),DK if int(q*7)%2 else '#c9c3c0')
    m,o=lids([(5,8,3,5),(16,8,3,5)],DK,21)
    save('coon',[('body',(0,9,0),B,(-9,8,-6.5)),('head',(0,20,0),H,(-12,19,-9)),('lids',(0,20,0),m,(o[0]-12,o[1]+19,o[2]-9)),('armL',(8,20,0),limb_('cL'),(6,9,-3)),('armR',(-8,20,0),limb_('cR'),(-12,9,-3)),('legL',(4,9,0),limb_('clL'),(1,-1,-3)),('legR',(-4,9,0),limb_('clR'),(-7,-1,-3)),('tail',(0,10,-5),T_,(-5,7,-15))],{'h':2.6})
def cub():
    W1,W2,W3,PK,DK='#fbf8f4','#ffffff','#e6e0da','#ffaab2','#3a3640'
    H=Micro(24,24,22,'cub.h'); H.sup(12,10,10,10.6,9,9,W1,3.4); H.speckle(W1,[W2,W3],.25,1,3); H.sup(12,7,17,5.4,4.6,4.6,W2,3)
    for x in(5,16): H.box(x,9,18,x+3,13,19.6,BLK); H.box(x+1.6,11.4,18,x+3,13,20,WHT)
    H.box(10.4,8.4,20.4,13.6,10.4,22,DK); H.box(11,4.6,20,13,6.4,21.6,'#ff8f8f'); H.box(3,6,17,5.8,8.4,19.6,PK); H.box(18.2,6,17,21,8.4,19.6,PK)
    for x in(2.4,16.6): H.box(x,16.6,8,x+5,21,11,W1); H.box(x+1.4,17.4,10.4,x+3.6,19.6,11.6,PK)
    B=Micro(18,14,14,'cub.b'); B.sup(9,7,7,8,7,6.4,W1,3.2); B.speckle(W1,[W2,W3],.25,2,3)
    def limb_(nm):
        a=Micro(7,11,8,nm); a.sup(3.5,5.6,3.8,3.2,5.6,3.4,W1,3.6)
        for k in range(3): a.box(.9+k*1.9,0,7,1.9+k*1.9,1.4,8,DK)
        return a
    m,o=lids([(5,9,3,4),(16,9,3,4)],W1,20)
    save('cub',[('body',(0,8,0),B,(-9,7,-7)),('head',(0,19,0),H,(-12,18,-9)),('lids',(0,19,0),m,(o[0]-12,o[1]+18,o[2]-9)),('armL',(8,19,0),limb_('bL'),(6,9,-3)),('armR',(-8,19,0),limb_('bR'),(-13,9,-3)),('legL',(4,8,0),limb_('blL'),(.6,-1,-3)),('legR',(-4,8,0),limb_('blR'),(-7.6,-1,-3))],{'h':2.4})
if __name__=='__main__':
    for f in(pip,orin,moss,sol,coon,cub): f()
    packtex()
