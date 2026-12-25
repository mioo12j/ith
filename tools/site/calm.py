"""Writes assets/css/calm.css: the reduced-motion rules again, for people who
press "Less movement" in the footer instead of setting it on their device.

    python3 tools/site/calm.py

Run it after changing anything inside a prefers-reduced-motion block."""
import glob,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','css')
def blocks(s):
    for m in re.finditer(r'@media \(prefers-reduced-motion: reduce\) \{',s):
        i=m.end(); k=1; j=i
        while k: k+={'{':1,'}':-1}.get(s[j],0); j+=1
        yield s[i:j-1]
def split(sel):
    o=[]; k=0; w=''
    for c in sel:
        k+=(c=='(')-(c==')')
        if c==',' and not k: o.append(w); w=''
        else: w+=c
    return [x.strip() for x in o+[w]]
def pre(x): return 'html.calm'+(x[4:] if x.startswith('html') else x if x.startswith('.js') else ' '+x)
out=['/* written by tools/site/calm.py: do not edit by hand */']
for f in sorted(glob.glob(os.path.join(R,'*.css')),key=lambda f:(os.path.basename(f)!='ith.css',f)):
    if f.endswith('calm.css'): continue
    for b in blocks(open(f,encoding='utf-8').read()):
        for sel,body in re.findall(r'([^{}]+)\{([^{}]*)\}',b): out.append('%s {%s}'%(', '.join(pre(x) for x in split(sel.strip())),body))
open(os.path.join(R,'calm.css'),'w',encoding='utf-8').write('\n'.join(out)+'\n'); print(len(out)-1,'rules')
