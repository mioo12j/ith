import json,glob
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=[p for p in glob.glob('../fonts/px/**/*.woff2',recursive=True) if 'jersey-10' in p.lower() and 'latin-400' in p and 'ext' not in p][0]; F=TTFont(f); gs=F.getGlyphSet(); cm=F.getBestCmap(); U=F['head'].unitsPerEm/18.6667
old=json.load(open('font.json')); 
def segs(g):
    p=DecomposingRecordingPen(gs); gs[g].draw(p); S=[]; cur=st=None
    for op,a in p.value:
        if op=='moveTo': cur=st=a[0]
        elif op=='lineTo': S.append((cur,a[0])); cur=a[0]
        elif op in('qCurveTo','curveTo'): S.append((cur,a[-1])); cur=a[-1]
        elif op in('closePath','endPath'):
            if cur!=st: S.append((cur,st))
    return S,gs[g].width
def bits(ch):
    S,w=segs(cm[ord(ch)]); rows=[]
    if not S: return None
    x0=min(min(a[0],b[0]) for a,b in S); x1=max(max(a[0],b[0]) for a,b in S); W=round((x1-x0)/U)
    for r in range(13):
        y=(9.5-r)*U; row=''
        for i in range(W):
            x=x0+(i+.5)*U; n=0
            for (ax,ay),(bx,by) in S:
                if (ay>y)!=(by>y) and x<(bx-ax)*(y-ay)/(by-ay)+ax: n^=1
            row+='#' if n else '.'
        rows.append(row)
    while len(rows)>10 and '#' not in rows[-1]: rows.pop()
    while len(rows[0])>1 and all(r[-1]=='.' for r in rows): rows=[r[:-1] for r in rows]
    return rows
same=sum(bits(c)==old[c] for c in 'ABgy57&' if c in old); print('match with earlier glyphs',same,'of 7')
for c in '()=_><";*#%|[]{}@$^~\\`₹–—’‘“”·':
    if ord(c) in cm and (c not in old or all(r[-1]=='.' for r in old[c]) or c in '()=_><'):
        b=bits(c)
        if b: old[c]=b
old['₹']=['#######','.##..#.','#######','.##.##.','#####..','##.....','.###...','..###..','...###.','....##.']
json.dump(old,open('font.json','w')); print(len(old),''.join(old)); [print('\n'.join(old[c]),'\n') for c in '(=₹_']
G=[]
for c,rows in old.items():
    w=len(rows[0]); rr=rows+['.'*w]*(13-len(rows)); G.append(json.dumps(c,ensure_ascii=False)+':"'+format(w,'x')+''.join(format(int(''.join('1' if ch=='#' else '0' for ch in r[::-1]),2),'03x') for r in rr)+'"')
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets/js/glyphs.js'); s=open(p).read(); a=s.index('export const GLYPHS={'); b=s.index('/* cells [x, y]'); s=s[:a]+'export const GLYPHS={'+','.join(G)+'};\n'+s[b:]; open(p,'w').write(s)
