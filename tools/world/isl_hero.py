from ride import *
import sys
G=32; T=60.5
def build():
    I=Isl(104,88,88,'hero')
    def hf(X,Z,e):
        m=26*np.exp(-(((X-30)/12.5)**2+((Z-19)/11.)**2))*(.88+.26*fbm(X/8,Z/8,4))+15*np.exp(-(((X-49)/12.)**2+((Z-14)/9.)**2)); t=17*np.exp(-(((X-78)/15.)**2+((Z-20)/12.5)**2)); t=np.round(t/2)*2
        return (m+t)*ss(48,38,Z)*np.clip(e*6,0,1)+1.3*fbm(X/11,Z/11,2)*ss(48,40,Z)
    island(I,52,46,46,38,G,23,hf,seed=3,edge=.24)
    for x in range(I.W):
        for z in range(I.D):
            t=I.hm[x,z]
            if t<0 or x>62: continue
            s=max(abs(I.hm[min(I.W-1,x+1),z]-t),abs(I.hm[x,min(I.D-1,z+1)]-t),abs(I.hm[max(0,x-1),z]-t),abs(I.hm[x,max(0,z-1)]-t))
            if t>G+6 and (s>=2 or t>G+17): I.b[x,t-3:t+1,z]=ID['stone'] if (x*7+z*3+t)%11 else ID['cobble']
            if t>G+18+int(3*noise(x/5,z/5,3)): I.b[x,t-1:t+1,z]=ID['snow']
    for x in range(62,100):
        for z in range(6,42):
            t=I.hm[x,z]
            if t>=G+2 and (t-G)%2==0 and I.hm[min(I.W-1,x+1),z]==t and I.hm[x,min(I.D-1,z+1)]==t and I.hm[x-1,z]==t and I.hm[x,z-1]==t and (x+2*z)%5!=0: 
                I.box(x+.04,t+1,z+.04,x+.96,t+1+(.78 if (x+z)%3 else .66),z+.96,'leafs_tea',int(tints('#ffffff','#d9ecc4',5)[(x*3+z)%5]),skip='y'); I.noflora[x,z]=True
    # pond under the fall, then the stream runs beneath the line and off the edge
    for x in range(22,42):
        for z in range(33,48):
            if ((x-31.5)/8.6)**2+((z-40)/5.6)**2<1+.18*noise(x/3,z/3,8): I.b[x,G:,z]=0; I.b[x,G,z]=ID['water']; I.b[x,G-1,z]=ID['sand']; I.hm[x,z]=G; I.noflora[x,z]=True
    river(I,[(30,44),(26,50),(25,58),(27,66),(24,75),(24,86)],2.3,level=G)
    x0=31; ys=[y for y in range(G+4,I.H) if I.b[x0,y,27]]; 
    for x in(30,31,32,33):
        for z in range(33,24,-1):
            t=I.top(x,z)
            if t>G+3:
                for y in range(G+1,min(t+1,G+17)): I.set(x,y,z+1,'fall',soft=False)
                I.b[x,min(t,G+16)+1:,z]=0; break
    lay(I,'hero')
    for x in range(20,31):
        for z in range(57,65):
            if I.hm[x,z]>=0 and 22<=x<=28: I.b[x,G,z]=ID['water']; I.b[x,G-1,z]=ID['gravel']; I.b[x,G+1,z]=0
    I.bx=[b for b in I.bx if not(b[6]=='ballast' and 21*16<=b[0]<29*16)]
    I.box(20.6,G+1,58,29.4,G+1.32,63,'stonebrick'); 
    for z in(57.7,62.95): I.box(20.6,G+.7,z,29.4,G+1.75,z+.35,'stonebrick')
    for x in range(I.W):
        for z in range(I.D):
            if I.b[x,G,z]==ID['water']:
                for dx,dz in((1,0),(-1,0),(0,1),(0,-1)):
                    if I.ok(x+dx,G,z+dz) and I.b[x+dx,G,z+dz]==0 and I.hm[x+dx,z+dz]<0:
                        for k in range(31): 
                            if I.b[x+dx,G-k,z+dz]==0: I.set(x+dx,G-k,z+dz,'fall')
    Y=station(I,46,G,53,28,'INSPIRE','inspire')
    for x in range(40,92):
        for z in range(66,69):
            if I.hm[x,z]>=0 and noise(x/5,z/3,5)>-.45: I.b[x,I.hm[x,z],z]=ID['path']; I.noflora[x,z]=True
    fence(I,[(34,64),(90,64)])
    cherry(I,37,48,12,7.6,1,puffs=8); cherry(I,87,50,12,7,2,puffs=7); cherry(I,15,53,11,6,3); cherry(I,62,42,12,6.5,4); cherry(I,95,64,8,4.6,5); cherry(I,8,66,8,4.6,6); cherry(I,74,40,9,5,9); cherry(I,17,38,8,4.5,11)
    for (x,z,hh) in((41,25,9),(46,19,10),(20,29,8),(52,17,8),(37,30,8),(57,16,9),(62,24,8),(47,28,7)): pine(I,x,z,max(6,hh-2),.6 if I.hm[x,z]>G+12 else 0)
    for (x,z) in((33,56),(12,60),(58,46),(92,58)): bush(I,x,z,1.5,'leaf_cherry' if (x+z)%2==0 else 'leaf_bush',PINKS[1] if (x+z)%2==0 else None)
    for (x,z) in((32,50),(20,46),(38,45)): rock(I,x,I.top(x,z),z,1.4)
    string(I,(39,G+13,49),(54,Y+10.5,50),1.0); string(I,(86,G+11,50),(69,Y+10.5,50),.9)
    I.noflora[30:80,75:82]=True; flora(I,.34,fd=.12); fluff(I,.85); ivy(I,60); ores(I,['amethyst','topaz','cyanite','rosequartz'],.004)
    return I
if __name__=='__main__':
    t=time.time(); I=build(); f,q=mesh(I,sun=(-.60,.50,.62),suncol=(2.0,1.8,1.55),sky=(.70,.80,.98),rays=int(sys.argv[1]) if len(sys.argv)>1 else 48); print('baked',round(time.time()-t,1)); pack('hero',[('still',(0,0,0),f,q)]); pass
