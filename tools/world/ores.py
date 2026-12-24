"""Six ore blocks, a hole, three cracks and six loose gems for the study-habits wall. Writes assets/art/ores.png and gems.png."""
import numpy as np,sys,os
from PIL import Image
import tex
R=np.random.default_rng(11); h=tex.h2
OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets/art/')
base=np.zeros((32,32,3)); 
import base64,io,re
css=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets/css/ith.css')).read(); deep=Image.open(io.BytesIO(base64.b64decode(re.search(r'--t-deep: url\(data:image/png;base64,([^)]+)\)',css)[1]))).convert('RGB'); base=np.array(deep).astype(float)
G=[('#0f7f6b','#2fb79c','#8af0d6','#e8fff8'),('#a8650f','#f0ab2c','#ffd977','#fff6d6'),('#9b1c4a','#e2447f','#ff9fc0','#ffe6ef'),('#1f6fae','#43b4e8','#a6e6ff','#f0fcff'),('#4a2f9b','#8a63e0','#c7aeff','#f4eeff'),('#8f3b14','#e8743a','#ffb37e','#fff0e2')]
# crystal shapes: 0 clear, 1 dark, 2 mid, 3 light, 4 spark
S=[["..1..",".131.","13421","12321",".121.","..1.."],["..11.",".1341","13321","1221.",".11.."],[".11..","1331.","13421",".1221","..11."],["..1.",".131","1342","1231",".121","..1."],[".1.","131","121",".1."],["11.","131",".11"]]
def stamp(A,y,x,k,c):
    for j,r in enumerate(S[k]):
        for i,v in enumerate(r):
            if v!='.' and 0<=y+j<32 and 0<=x+i<32: A[y+j,x+i]=h(c[int(v)-1])
    # a little shade under each crystal
    for i,v in enumerate(S[k][-1]):
        if v!='.' and y+len(S[k])<32 and x+i<32: A[y+len(S[k]),x+i]*=.72
P=[[(4,4,0),(3,20,1),(13,12,3),(20,3,2),(19,22,0),(12,25,4),(26,14,5)],[(3,12,2),(6,3,4),(9,22,0),(15,6,1),(19,17,3),(24,25,4),(25,8,2)],[(5,22,3),(4,6,0),(14,3,5),(13,15,2),(21,10,1),(20,25,0),(2,15,4)],[(2,4,1),(5,17,0),(12,26,4),(16,9,3),(17,19,1),(24,3,0),(25,15,5)],[(3,24,0),(4,9,2),(12,2,1),(14,17,0),(22,8,3),(23,22,2),(10,13,5)],[(4,14,1),(8,4,3),(7,25,4),(17,11,0),(16,22,2),(25,4,1),(25,17,4)]]
T=[]
for c,p in zip(G,P):
    A=base.copy()
    for y,x,k in p: stamp(A,y,x,k,c)
    T.append(np.dstack([np.clip(A,0,255),np.full((32,32),255.)]))
# the hole behind a broken block
A=base*.34+h('#0b0c2a')*.3
for i in range(32):
    for j in range(32):
        d=min(i,j,31-i,31-j)
        if d<3: A[i,j]*=(.55 if i<3 or j<3 else .8)
T.append(np.dstack([A,np.full((32,32),255.)]))
# cracks grow from the middle
walks=[]
for a in range(7):
    y,x=15.5,15.5; an=a*2*np.pi/7+R.uniform(-.3,.3); L=[]
    for s in range(22):
        an+=R.uniform(-.55,.55); y+=np.sin(an); x+=np.cos(an); L.append((int(y),int(x)))
        if s in(7,12): 
            by,bx,bn=y,x,an+R.choice([-1,1])*1.1; 
            for q in range(6): by+=np.sin(bn); bx+=np.cos(bn); L.append((int(by),int(bx)))
    walks.append(L)
for st,(n,w) in enumerate([(9,4),(20,6),(40,7)]):
    A=np.zeros((32,32,4))
    for L in walks[:w]:
        for y,x in L[:n]:
            if 0<=y<32 and 0<=x<32: A[y,x]=(*h('#14142e'),225)
    for y in range(31,0,-1):
        for x in range(32):
            if A[y-1,x,3]>200 and A[y,x,3]==0: A[y,x]=(255,255,255,46)
    T.append(A)
Image.fromarray(np.hstack(T).astype(np.uint8),'RGBA').quantize(200,method=Image.Quantize.FASTOCTREE,dither=0).save(OUT+'ores.png',optimize=True)
# loose gems, one per ore, 16 px each
BIG=["....1111....","..11333311..",".1334433321.","134433332221","133333322221",".1333322221.","..13322221..","...133221...","....1321....",".....11....."]
Z=[]
for n,c in enumerate(G):
    A=np.zeros((16,16,4))
    for j,r in enumerate(BIG):
        for i,v in enumerate(r):
            if v!='.': A[3+j,2+i]=(*h(c[int(v)-1]),255)
    Z.append(A)
Image.fromarray(np.hstack(Z).astype(np.uint8),'RGBA').quantize(60,method=Image.Quantize.FASTOCTREE,dither=0).save(OUT+'gems.png',optimize=True)
print(os.path.getsize(OUT+'ores.png'),os.path.getsize(OUT+'gems.png'))
