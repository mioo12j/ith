"""Writes the shared header, menu, footer and head tags into every page again.

    python3 tools/site/stamp.py            every page
    python3 tools/site/stamp.py a.html     just that one
    python3 tools/site/stamp.py --check    say what would change, write nothing

A page keeps its own title, description, robots, canonical, theme colour and
stylesheets: they are read from the page before its head is written again."""
import glob,html,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import chrome
ROOT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
def block(s,name): return re.search(r'<!--chrome:%s-->\n(.*?)\n<!--/chrome:%s-->'%(name,name),s,re.S)
def one(rx,s,d=''): m=re.search(rx,s,re.S); return html.unescape(m.group(1)) if m else d
def stamp(path):
    s=old=open(path,encoding='utf-8').read(); h=block(s,'head')
    if not h: return None
    h=h.group(1); name=os.path.basename(path); p=dict(path=name,title=one(r'<title>(.*?)</title>',h),desc=one(r'<meta name="description" content="(.*?)">',h),robots=one(r'<meta name="robots" content="(.*?)">',h),theme=one(r'<meta name="theme-color" content="(.*?)">',h))
    c=one(r'<link rel="canonical" href="(.*?)">',h) or one(r'<meta property="og:url" content="(.*?)">',h)
    if name!='index.html': p['canon']=c.replace(chrome.SITE,'',1)
    p['css']=[x for x in re.findall(r'<link rel="stylesheet" href="assets/css/([\w-]+)\.css\?v=',h) if x not in ('ith','calm')]  # calm.css is only for people who ask for it: the head script adds it
    p['base']=name=='404.html'  # it answers for any address, also /a/b/c, so its files are looked up from the top
    t=block(s,'top').group(1)
    for k,v in (('head',chrome.head(p)),('top',chrome.top(name,bool(re.search(r'<header class="top[^"]* on-dark',t)))),('foot',chrome.foot(name))): s=re.sub(r'(<!--chrome:%s-->\n).*?(\n<!--/chrome:%s-->)'%(k,k),lambda m:m.group(1)+v+m.group(2),s,count=1,flags=re.S)
    s=re.sub(r'(assets/(?:js|css)/[\w-]+\.(?:js|css)\?v=)\w+',r'\g<1>'+chrome.V,s)
    return s if s!=old else ''
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('-')] or sorted(glob.glob(os.path.join(ROOT,'*.html'))); n=k=0
    for f in a:
        f=f if os.path.isabs(f) else os.path.join(ROOT,f); r=stamp(f)
        if r is None: print('no markers:',os.path.basename(f)); continue
        k+=1
        if r:
            n+=1
            if '--check' in sys.argv: print('would change:',os.path.basename(f))
            else: open(f,'w',encoding='utf-8').write(r)
    print('%d of %d pages %s'%(n,k,'differ' if '--check' in sys.argv else 'written'))
    bad=[f for f in glob.glob(os.path.join(ROOT,'*.html')) if re.search(r'<link[^>]*calm\.css',open(f,encoding='utf-8').read())]
    if bad: sys.exit('calm.css would switch the animations off for everybody on: '+', '.join(map(os.path.basename,bad)))
    if n and '--check' in sys.argv: sys.exit(1)
