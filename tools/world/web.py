"""Fonts and small textures for the pages themselves: python3 web.py <folder with the Jersey and Anek packages>"""
import sys,os,io,json,base64,shutil
import numpy as np
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
HERE=os.path.dirname(os.path.abspath(__file__)); A=os.environ.get('ASSETS') or os.path.join(HERE,'..','..','assets')
SRC=sys.argv[1]; F=os.path.join(A,'fonts'); os.makedirs(F,exist_ok=True)
def copy(p,n): shutil.copyfile(os.path.join(SRC,p),os.path.join(F,n))
copy('px/_fontsource_jersey-10/package/files/jersey-10-latin-400-normal.woff2','jersey-10.woff2')
copy('px/_fontsource_jersey-15/package/files/jersey-15-latin-400-normal.woff2','jersey-15.woff2')
copy('pk/_fontsource-variable_anek-latin/package/files/anek-latin-latin-wght-normal.woff2','anek-latin.woff2')
copy('px/_fontsource_jersey-10/package/LICENSE','OFL-Jersey.txt'); copy('pk/_fontsource-variable_anek-latin/package/LICENSE','OFL-Anek.txt')
t=TTFont(os.path.join(SRC,'pk/_fontsource-variable_anek-latin/package/files/anek-latin-latin-ext-wght-normal.woff2'))
s=subset.Subsetter(); s.populate(unicodes=[0x20B9]); s.subset(t); t.flavor='woff2'; t.save(os.path.join(F,'anek-rupee.woff2'))
# our own small set of pixel signs, drawn on the same grids as Jersey 10 and Jersey 15
G10={'₹':['#######','...##..','...##..','#######','...##..','#####..','.##....','..##...','...##..','....##.'],
'→':['.......','...#...','...##..','######.','#######','######.','...##..','...#...','.......','.......'],
'←':['.......','...#...','..##...','.######','#######','.######','..##...','...#...','.......','.......'],
'↓':['.......','..###..','..###..','..###..','#######','.#####.','..###..','...#...','.......','.......'],
'↑':['.......','...#...','..###..','.#####.','#######','..###..','..###..','..###..','.......','.......'],
'↗':['.......','.######','.######','....###','...####','..###.#','.###...','###....','.#.....','.......'],
'✓':['.......','......#','.....##','....##.','#..##..','##.##..','.####..','..##...','.......','.......'],
'✕':['.......','##...##','###.###','.#####.','..###..','.#####.','###.###','##...##','.......','.......'],
'★':['...#...','...#...','..###..','#######','.#####.','..###..','.#####.','.##.##.','.#...#.','.......'],
'♥':['.......','.##.##.','#######','#######','#######','.#####.','..###..','...#...','.......','.......']}
G15={'₹':['##########','##########','....###...','.....###..','##########','##########','.....###..','....###...','#######...','######....','..###.....','...###....','....###...','.....###..','......###.'],
'→':['...........','...........','.....#.....','.....##....','.....###...','#########..','##########.','###########','##########.','#########..','.....###...','.....##....','.....#.....','...........','...........'],
'←':['...........','...........','.....#.....','....##.....','...###.....','..#########','.##########','###########','.##########','..#########','...###.....','....##.....','.....#.....','...........','...........'],
'↓':['...........','....###....','....###....','....###....','....###....','....###....','###########','.#########.','..#######..','...#####...','....###....','.....#.....','...........','...........','...........'],
'↑':['...........','.....#.....','....###....','...#####...','..#######..','.#########.','###########','....###....','....###....','....###....','....###....','....###....','...........','...........','...........'],
'↗':['...........','..#########','..#########','......#####','.....######','....######.','...####.##.','..####..##.','.####...##.','####.......','###........','.#.........','...........','...........','...........'],
'✓':['...........','...........','.........##','........###','.......###.','......###..','##...###...','###.###....','.#####.....','..###......','...#.......','...........','...........','...........','...........'],
'✕':['...........','...........','##.......##','###.....###','.###...###.','..###.###..','...#####...','....###....','...#####...','..###.###..','.###...###.','###.....###','##.......##','...........','...........'],
'★':['.....#.....','.....#.....','....###....','....###....','###########','###########','.#########.','..#######..','...#####...','..#######..','..###.###..','.###...###.','.#.......#.','...........','...........'],
'♥':['...........','..##...##..','.####.####.','###########','###########','###########','###########','.#########.','..#######..','...#####...','....###....','.....#.....','...........','...........','...........']}
def bits(name,file,G,upm,px,asc,desc):
    order=['.notdef']+['u%04X'%ord(c) for c in G]; fb=FontBuilder(upm,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap({ord(c):'u%04X'%ord(c) for c in G}); gl={}; me={}
    p=TTGlyphPen(None); gl['.notdef']=p.glyph(); me['.notdef']=(px*4,0)
    for c,rows in G.items():
        p=TTGlyphPen(None); h=len(rows)
        for r,row in enumerate(rows):
            k=0
            while k<len(row):
                if row[k]=='#':
                    j=k
                    while j<len(row) and row[j]=='#': j+=1
                    x0,x1,y0,y1=k*px,j*px,(h-1-r)*px,(h-r)*px; p.moveTo((x0,y0)); p.lineTo((x0,y1)); p.lineTo((x1,y1)); p.lineTo((x1,y0)); p.closePath(); k=j
                else: k+=1
        gl['u%04X'%ord(c)]=p.glyph(); me['u%04X'%ord(c)]=((len(rows[0])+(1 if h==10 else 2))*px,0)
    fb.setupGlyf(gl); fb.setupHorizontalMetrics({k:(w,0) for k,(w,_) in me.items()}); fb.setupHorizontalHeader(ascent=asc,descent=desc); fb.setupNameTable({'familyName':name,'styleName':'Regular'}); fb.setupOS2(sTypoAscender=asc,sTypoDescender=desc,usWinAscent=asc,usWinDescent=-desc); fb.setupPost(); f=fb.font; f.flavor='woff2'; f.save(os.path.join(F,file))
bits('ITH Bits 10','bits-10.woff2',G10,1400,75,1125,-375); bits('ITH Bits 15','bits-15.woff2',G15,1350,50,1050,-300)
# ground textures, softened so words can sit on them
from tex import T
def soft(n,mul=(1,1,1),k=1.,add=(0,0,0)):
    a=T[n][...,:3].astype(float); m=a.reshape(-1,3).mean(0); a=(m+(a-m)*k)*np.array(mul)+np.array(add); return np.clip(np.round(a),0,255).astype(np.uint8)
def png(a,mode=None):
    im=Image.fromarray(a); 
    if im.mode=='RGB': im=im.quantize(16,dither=0)
    b=io.BytesIO(); im.save(b,'PNG',optimize=True); return b.getvalue()
def tile2(n,**k):                                                   # 32x32, four turns of one tile, so the repeat hides
    a=soft(n,**k); r=np.zeros((32,32,3),np.uint8); r[:16,:16]=a; r[:16,16:]=a[:,::-1]; r[16:,:16]=np.roll(a[:, ::-1],5,1); r[16:,16:]=np.roll(a,9,1); return r
out={}
g=T['grass_fringe'] if 'grass_fringe' in T else None
print('fringe',g.shape, g[...,3].min())
out['grass']=png(soft('grass_top',(.80,1.0,.62),.8))
fr=np.zeros((16,16,4),np.uint8); fr[...,:3]=np.clip(g[...,:3].astype(float)*np.array((.80,1.0,.62)),0,255); fr[...,3]=np.where(g[...,3]>100,255,0)
b=io.BytesIO(); Image.fromarray(fr).save(b,'PNG',optimize=True); out['fringe']=b.getvalue()
out['dirt']=png(tile2('dirt',k=.55,mul=(.74,.66,.70))); out['stone']=png(tile2('stone',k=.5,mul=(.50,.50,.62))); out['deep']=png(tile2('deep',k=.55,mul=(.62,.60,.82))); out['bed']=png(tile2('darkrock',k=.6,mul=(.40,.38,.55)))
out['plank']=png(soft('plank_cherrywood',k=.8)); out['paper']=png(tile2('plaster',k=.5,mul=(1.04,1.02,1.0)))
B=np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]])
rows=24; d=np.zeros((rows,8,4),np.uint8)
for y in range(rows):
    for x in range(8): d[y,x]=(255,255,255,255 if (y+.5)/rows*64>B[y%8,x] else 0)
b=io.BytesIO(); Image.fromarray(d).save(b,'PNG',optimize=True); out['dither']=b.getvalue()
css=[]
for k,v in out.items(): css.append('  --t-%s: url(data:image/png;base64,%s);'%(k,base64.b64encode(v).decode())); print(k,len(v))
os.makedirs(os.path.join(A,'css'),exist_ok=True); open(os.path.join(A,'css','_textures.css'),'w').write(':root {\n'+'\n'.join(css)+'\n}\n')
for f in sorted(os.listdir(F)): print(f,os.path.getsize(os.path.join(F,f)))
