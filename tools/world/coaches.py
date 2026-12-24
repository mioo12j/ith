"""Eight coaches, one per arena, only ever used to render assets/art/coaches.webp"""
import vox
from vox import *
import train as T
L=[('science','#7fd6c8','#23897f','#1f5f8f'),('maths','#8cc7f7','#2f74bd','#fff3e0'),('writing','#fff3e0','#f093b4','#e86f9b'),('art','#f8b9cf','#ee7fa8','#2257a4'),('coding','#c3adf5','#7a57cf','#33307a'),('quiz','#fbd36b','#d28a1c','#c9434a'),('ideas','#fbb48a','#dd6a3c','#2257a4'),('speaking','#f28a8f','#b8285f','#fff3e0')]
if __name__=='__main__':
    import sys
    vox.OUT='/tmp/claude-0/s/804872108571/scratchpad/dev/w/'; S=(-.45,.6,.66); P=[]
    for i,(n,a,b,r) in enumerate(L): m=T.coach('c'+n,a,b,r,i); [m.box(9+k*16.2,28,30.6,9+k*16.2+11,41,32.99,None) for k in range(5)]; m.box(7,16,6.2,87,43,7.6,'#ffdca6'); m.glow('#ffdca6',1.05); P.append((n,(0,0,0),m.faces(sun=S,origin=(-m.W/2,0,-m.D/2),rays=48,mx=10),None))
    vox.pack('coaches',P); print('ok')
