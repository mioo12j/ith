import sys,time
from props import *
t=time.time(); S=Set(); r=0
L=[dome(),armilla(26,GD),saturn(),dish(),solid_cube(),solid_pyr(),solid_oct(),solid_torus(),sym(PI,PK2),sym(SIG,TL2),book(),quill(),boat(),brush('#ee4d5f','#ff7a86'),easel(),palette_(),tube('#ee4d5f'),bigq(),rocket(),vanes(),mic(),wheel(),gondola(),carousel(),*bot()]
print('sculpt',time.time()-t)
for i,m in enumerate(L):
    k=1.6 if max(m.W,m.H,m.D)>90 else 2 if max(m.W,m.H,m.D)>50 else 3; S.add('p%d'%i,m,((i%9)*13,-(i//9)*14,0),k)
import vox; vox.OUT='/tmp/claude-0/s/804872108571/scratchpad/dev/w/'; os.makedirs(vox.OUT,exist_ok=True)
pack('propsheet',[(n,p,f,q) for n,p,f,q in S.parts],{'put':S.put}); vox.OUT=OUT; packtex(); print(time.time()-t)
