"""The Curiosity Exchange (folder belgium/): writes the shared head, header, menu and footer into its pages.

    python3 tools/site/belgium.py            write
    python3 tools/site/belgium.py --check    say what would change, write nothing

Titles, descriptions and the order of the menu live here. Everything between the <!--be:…--> markers in a page is
written by this script, so change it here and not in the page. While js/programme.js says status 'proposal' or
'closed' the pages ask search engines to stay away: a partnership is announced by the partners, not by a crawler."""
import html,json,math,os,re,subprocess,sys
ROOT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); DIR=os.path.join(ROOT,'belgium')
SITE='https://inspiretalenthub.in/belgium/'; V='2'
STATUS=re.search(r"status:\s*'(\w+)'",open(os.path.join(DIR,'js','programme.js'),encoding='utf-8').read()).group(1)
# file: (title, description, name in the menu, colour of the browser bar)
PAGES={
 'index':('The Curiosity Exchange: Inspire Talent Hub and the Embassy of Belgium in India','A season of competitions for school students all over India: policy writing, a history quiz, poetry, songs and bands, comics and speaking. Online, for Classes 6 to 12.','Start','#f6e8c8'),
 'history':('Two countries, one history: The Curiosity Exchange','Follow a blue bird through ten paper stories that Belgium and India have in common, from a unicorn and a red thread to a triptych, a comic strip and a praline.','History','#f0dfb8'),
 'competitions':('Choose a competition: The Curiosity Exchange','Fourteen competitions for Classes 6 to 12, each with its own flower: paint, thread, ink, tongues, stage, table and light. Put the ones you like in your vase.','Competitions','#f0dfb8'),
 'collaboration':('The collaboration: Inspire Talent Hub and the Embassy of Belgium in India','Who is behind the Curiosity Exchange, what each side brings, and what Belgium and India have already made together since 1947, and long before.','The collaboration','#f0dfb8'),
 'stories':('Ten stories on the loom: The Curiosity Exchange','A tapestry that weaves itself as you read: the unicorn, the red thread, two leaping horses, the praline and the bowl of milk. Ten Belgian stories, each with an Indian twin.','Ten stories','#f0dfb8'),
 'field-guide':('A field guide to two countries: The Curiosity Exchange','A street of paper houses from Belgium and India. Behind every door: how the two countries speak, govern, paint, draw comics, cook, sing and celebrate.','Field guide','#f0dfb8'),
 'rules':('The rules: The Curiosity Exchange','Whose work it has to be, how it is judged, what happens to it afterwards, and how we look after the people who enter.','Rules','#f0dfb8'),
 'questions':('Questions: The Curiosity Exchange','A fox asks, a jackal answers: who can enter, what it costs, what the Embassy does, and what happens after you have paid.','Questions','#f0dfb8'),
 'register':('Write your letter: The Curiosity Exchange','Tell us who is going. One letter, for one student or a whole school.','','#f0dfb8'),
 'payment':('Seal it: The Curiosity Exchange','Check the letter, look at the stamps, and press the seal to pay.','','#f0dfb8'),
 'confirmed':('Your flower is in the carpet: The Curiosity Exchange','Your registration, to keep or to print.','','#f0dfb8'),
 'credits':('Whose pictures these are: The Curiosity Exchange','Every engraving, painting, lace and flower on these pages, where it is kept, and who made it.','Credits','#f0dfb8'),
}
# css files and script of a page, next to belgium.css and site.js
OWN={'index':(['home'],''),'competitions':(['pick'],'pick'),'register':(['post'],'letter'),'payment':(['post'],'seal'),'confirmed':(['post'],'kept'),'collaboration':(['herd'],'herd'),'field-guide':(['street'],'street'),'rules':(['read'],'charter'),'questions':(['read','ask'],'ask'),'stories':(['read','tell'],'tell'),'credits':(['back'],'back')}
MENU=['competitions','collaboration','history','field-guide','stories']; SMALL=['rules','questions','credits','index']
E=html.escape; COVER='Two printed trees of life in flower on cotton cloth, and between them the words The Curiosity Exchange'
def url(p): return './' if p=='index' else p
VASE='<svg viewBox="0 0 24 30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.4 13.6h7.2M9 13.7c.3 2-3.7 3.900-3.700 8.200 0 4 2.500 6.600 6.700 6.600s6.700-2.600 6.700-6.600c0-4.300-4-6.200-3.700-8.200M6 20.400c3 1.500 9 1.500 12 0"/><path d="M12 13.300V6.800M10.200 13.300 7.300 8.200M13.800 13.300l2.800-4.200"/><path d="M12 6.800c-2-.7-2.800-2.200-2.300-4.200.9.300 1.500.8 2.300 1.900.8-1.100 1.400-1.600 2.300-1.900.5 2-.3 3.500-2.300 4.200Z"/><circle cx="6.500" cy="7" r="1.700"/><circle cx="17.400" cy="7.800" r="1.700"/></svg>'
def head(p):
    t,dsc,_,col=PAGES[p]; u=SITE+('' if p=='index' else p); rob='index,follow,max-image-preview:large' if STATUS=='open' and p not in('register','payment','confirmed') else 'noindex,nofollow'
    return f'''<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(t)}</title>
<meta name="description" content="{E(dsc)}">
<meta name="robots" content="{rob}">
<link rel="canonical" href="{u}">
<meta name="theme-color" content="{col}">
<link rel="icon" href="../assets/icon.svg" type="image/svg+xml"><link rel="icon" href="../assets/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="../assets/icon-180.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="The Curiosity Exchange"><meta property="og:locale" content="en_IN"><meta property="og:title" content="{E(t)}"><meta property="og:description" content="{E(dsc)}"><meta property="og:url" content="{u}"><meta property="og:image" content="{SITE}art/still/cover.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{COVER}"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="fonts/garamond.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/tiro.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/belgium.css?v={V}">
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="js/site.js"></script>{own(p)}'''
def own(p):
    c,j=OWN.get(p,([],'')); return ''.join(f'\n<link rel="stylesheet" href="css/{x}.css?v={V}">' for x in c)+(f'\n<script type="module" src="js/{j}.js"></script>' if j else '')
def cur(p,q): return ' aria-current="page"' if p==q else ''
def pair(cls='pair'): return '<a class="%s" href="./" aria-label="The Curiosity Exchange, by Inspire Talent Hub and the Embassy of Belgium in India: start page"><span class="m"><img src="art/cut/ith-s.webp" alt="" width="110" height="132"><span class="x" aria-hidden="true">×</span><img src="art/cut/arms-s.webp" alt="" width="109" height="132"></span><span class="n" aria-hidden="true"><span>Inspire Talent Hub</span><span>Embassy of Belgium in India</span></span></a>'%cls
def top(p):
    nav=''.join(f'<a href="{url(q)}"{cur(p,q)}>{PAGES[q][2]}</a>' for q in MENU)
    li=lambda L:''.join(f'<li><a href="{url(q)}"{cur(p,q)}>{PAGES[q][2]}</a></li>' for q in L)
    return f'''<a class="skip" href="#main">Skip to content</a><noscript><p class="nojs">JavaScript is off, so nothing will move and you can’t register. Every story and every rule is still here to read.</p></noscript>
<header class="top">{pair()}<nav class="nav" aria-label="Main">{nav}</nav><a class="vase-b" href="competitions#/vase">{VASE}<b aria-hidden="true"></b><span class="vh">Your vase</span></a><a class="menu-b" href="#foot"><svg viewBox="0 0 26 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M1.500 3c7-2 16 1.500 23-.5M1.500 8.500c8 1.500 15-1.500 23 0M1.500 13.700c6-1.700 14 1.300 20-.2"/></svg>Menu</a></header>
<dialog class="fold" id="menu" aria-label="Menu"><div class="leaf"><div class="hd">{pair()}<button class="lnk" type="button" data-shut>Close</button></div><nav class="un" aria-label="Pages"><ul>{li(MENU[:3])}</ul></nav></div><div class="leaf"><ul>{li(MENU[3:])}<li><a href="competitions#/vase">Your vase</a></li></ul></div><div class="leaf sm"><ul>{li(SMALL)}<li><a href="/">Inspire Talent Hub</a></li><li><a href="/contact">Contact</a></li></ul></div></dialog>'''
def foot(p):
    li=lambda L:''.join(f'<li><a href="{url(q)}"{cur(p,q)}>{PAGES[q][2]}</a></li>' for q in L)
    note='<p class="slip-n">This is a proposal, made for the Embassy to look at. Nothing here has been announced yet: fees, dates and competitions can still change, and nobody can be charged.</p>' if STATUS=='proposal' else ''
    return f'''<footer class="foot" id="foot"><div class="wrap"><div class="in"><div><div class="em"><img src="art/cut/ith.webp" alt="Inspire Talent Hub" width="382" height="460" loading="lazy"><span aria-hidden="true">×</span><img src="art/cut/arms.webp" alt="Arms of the Kingdom of Belgium" width="378" height="460" loading="lazy"></div><p class="type" style="font-size:1.6rem">The Curiosity Exchange</p><p>Inspire Talent Hub and the Embassy of Belgium in India</p>{note}</div><div><h2>Look round</h2><ul>{li(['index']+MENU)}</ul></div><div><h2>Good to know</h2><ul>{li(['rules','questions','credits'])}<li><a href="mailto:info@inspiretalenthub.in">Write to us</a></li><li><a href="/">Inspire Talent Hub</a></li></ul></div></div><ul class="fine"><li lang="nl">Eendracht maakt macht</li><li lang="fr">L’union fait la force</li><li lang="de">Einigkeit macht stark</li><li lang="hi">एकता में बल है</li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li><li><a href="/refund">Refunds</a></li><li><a href="/safety">Safety</a></li></ul></div></footer>'''
# ---- the competitions, written out from js/programme.js so that they can be read without scripts ----
def programme():
    src=os.path.join(DIR,'js','programme.js').replace('\\','/'); js='import * as P from "file://%s"; console.log(JSON.stringify({P:P.PROGRAMME,H:P.HOUSES,C:P.COMPETITIONS.map(c=>({...c,team:P.team(c)}))}))'%src
    return json.loads(subprocess.run(['node','--input-type=module','-e',js],capture_output=True,text=True,check=True).stdout)
# width, height, where the stem leaves the picture, and where a bird could sit (all from the pictures in art/cut)
FL={'tulip':(396,620,.675),'violet':(477,620,.787),'cornflower':(350,620,.523),'camellia':(427,620,.182),'dahlia':(497,620,.505),'fritillary':(423,620,.623),'narcissus':(355,620,.385),'iris':(492,620,.379),'bombax':(471,620,.54),'peony':(508,620,.534),'carnation':(295,620,.511),'marigold':(406,620,.456),'daisy':(485,620,.351),'palash':(331,620,.377)}
def scallop(n,d,p=1):
    P=[]
    for i in range(n*8):
        a=i/(n*8)*2*math.pi; w=abs(math.cos(a*n/2)); r=50*(1-d+d*w**p); P.append('%.1f%% %.1f%%'%(50+r*math.sin(a),50-r*math.cos(a)))
    return 'polygon(%s)'%','.join(P)
def flower(n,at=''): w,h,_=FL[n]; return f'<img src="art/cut/f-{n}.webp" alt="" width="{w}" height="{h}" loading="lazy" decoding="async"{at}>'
def pane():
    """what a window for two does to the light: pointed arches above, stars below"""
    o=[]
    for i in range(3):
        x=16+i*92; o.append(f'<path d="M{x} 150V86Q{x} 34 {x+38} 14Q{x+76} 34 {x+76} 86V150Z"/>')
        for j in range(2):
            cx,cy=x+38,204+j*92; o.append('<path d="M%s Z"/>'%'L'.join('%.1f %.1f'%(cx+(38 if k%2==0 else 21)*math.sin(k*math.pi/8),cy-(38 if k%2==0 else 21)*math.cos(k*math.pi/8)) for k in range(16)))
        if i<2:
            for j in range(3): cx,cy=x+84,160+j*92; o.append(f'<path d="M{cx} {cy-15}L{cx+11} {cy}L{cx} {cy+15}L{cx-11} {cy}Z"/>')
    return '<svg class="ex pane" viewBox="0 0 292 350" aria-hidden="true"><defs><radialGradient id="pn"><stop offset="0" stop-color="#6b4a1e" stop-opacity=".34"/><stop offset=".7" stop-color="#6b4a1e" stop-opacity=".2"/><stop offset="1" stop-color="#6b4a1e" stop-opacity="0"/></radialGradient></defs><rect x="-60" y="-60" width="412" height="470" fill="url(#pn)"/><g fill="#fffbe6">%s</g></svg>'%''.join(o)
LOOK={ # how large, how it leans, and what else happens around it
 'impossible-bouquet':(1,-3,''),'no-bigger-than-your-hand':(.31,2,'<i class="ex card10" aria-hidden="true"></i>'),
 'a-thousand-flowers':(.88,0,'<span class="ex field" aria-hidden="true">%s</span>'%''.join(flower('cornflower',f' style="--x:{x}%;--y:{y}%;--h:{h}%;--r:{r}deg;--d:{d}"') for x,y,h,r,d in ((-7,2,56,-7,.1),(7,-3,42,5,.3),(14,8,64,-3,.2),(56,6,60,4,.25),(66,-3,42,-3,.4),(30,-6,34,-4,.5),(51,-6,32,6,.55)))),
 'a-gift-of-thread':(.82,5,''),'one-page-two-worlds':(.96,-4,'<span class="ex strip2" aria-hidden="true"><i></i><i></i><i></i></span>'),
 'the-fox-and-the-jackal':(.94,0,'<span class="ex foxes" aria-hidden="true"><img class="f" src="art/cut/fable0.webp" alt="" width="620" height="462" loading="lazy"><img class="j" src="art/cut/fable3.webp" alt="" width="620" height="543" loading="lazy"></span>'),
 'a-word-for-belgium':(.92,3,'<span class="ex say" aria-hidden="true"><b lang="hi" style="--x:4%;--y:12%;--r:-6deg;--d:.3">अपनापन</b><b style="--x:70%;--y:6%;--r:5deg;--d:.55">goesting</b><b lang="hi" style="--x:76%;--y:70%;--r:-4deg;--d:.8">जुगाड़</b><b style="--x:0%;--y:64%;--r:4deg;--d:1">drache</b></span>'),
 'the-town-with-three-languages':(.95,-2,'<span class="ex sign" aria-hidden="true"><b lang="nl" style="--y:46%;--r:-3deg;--c:#f6e3ae;--d:.35">school</b><b class="l" lang="fr" style="--y:57%;--r:2deg;--c:#efc9bd;--d:.5">école</b><b lang="de" style="--y:68%;--r:4deg;--c:#d5dfc4;--d:.65">Schule</b></span>'),
 'sax-sitar-you':(1,4,''),'the-leap':(.70,-2,'<span class="ex leap" aria-hidden="true"><img class="b1" src="art/cut/bayard.webp" alt="" width="820" height="577" loading="lazy"><img class="b2" src="art/cut/chetak.webp" alt="" width="820" height="680" loading="lazy"></span>'),
 'the-next-praline':(.94,3,''),'the-recipe-exchange':(.92,-3,''),
 'day-one':(.70,0,'<span class="ex sun" aria-hidden="true">%s</span>'%''.join(f'<i style="--c:{c};--s:{s};--d:{d};--cp:{cp}"></i>' for c,s,d,cp in (('#33435c',1,0,scallop(30,.035)),('#4a7378',.84,.12,scallop(24,.045)),('#92a78c',.69,.22,scallop(20,.06)),('#d39a88',.55,.32,scallop(16,.09,1.4)),('#e0a748',.42,.42,scallop(14,.12,1.6)),('#fff1c6',.28,.5,scallop(12,.2,1.2))))),
 'a-window-for-two':(.86,3,pane()),
}
TONE={'paint':'#f4e7ca','thread':'#f0e2d3','ink':'#e9e3cf','tongues':'#e6e6cf','stage':'#f0dcc4','table':'#f3e2bb','light':'#e4e4da'}
def commas(n): return f'{n:,}' if n<100000 else str(n)
def comp(c,i,P):
    n=c['flower']; w,h,rt=FL[n]; k,r,ex=LOOK[c['id']]; I=c['id']; img=lambda cls: f'<img class="{cls}" src="art/cut/{"e" if cls=="et" else "f"}-{n}.webp" alt="" width="{w}" height="{h}" loading="{"eager" if i<1 else "lazy"}" decoding="async">'
    cl='Classes %d to %d'%(max(c['lo'],P['classes'][0]),P['classes'][1])
    marks=''.join(f'<li><span>{E(a)}</span><i style="--m:{b}"></i><b>{b}</b></li>' for a,b in c['marks'])
    return f"""<li class="pk {'r' if i%2 else 'l'}" id="{I}" data-id="{I}"><div class="fl" style="--k:{k};--r:{r};--rt:{rt}">{ex}<div class="st" data-perch="{n}">{img('sh')}{img('et')}{img('co')}</div></div>
<div class="tx"><h3>{E(c['name'])}</h3><p class="ln">{E(c['line'])}</p><p class="mk">{E(c['make'])}</p><p class="who"><span>{E(c['team'])}.</span> <span>{cl}.</span> <span>₹{commas(P['fee'])} a student.</span></p>
<div class="act"><button class="btn hot take" type="button">Put it in my vase</button><span class="step" role="group" aria-label="How many students for {E(c['name'])}"><button type="button" class="dn" aria-label="One less">−</button><output>1</output><button type="button" class="upp" aria-label="One more">+</button><span class="u">student</span></span><button class="lnk out" type="button">Take it out</button><button class="lnk more" type="button" aria-expanded="false" aria-controls="{I}-brief">The whole brief</button></div>
<div class="br" id="{I}-brief"><div class="pg"><h4>Where it comes from</h4><p>{E(c['twin'])}</p></div><div class="pg"><h4>What you send in</h4><p>{E(c['hand'])}</p><h4>Why this flower</h4><p>{E(c['why'])}</p></div><div class="pg"><h4>How it’s marked</h4><ul class="marks">{marks}</ul></div></div></div></li>"""
def garland():
    """marigolds on red thread over the kitchen door: three loops and four strands"""
    X=[-3,31,69,103]; n=0; heads=[]; lines=[]; sag=6.4
    def put(x,y,r):
        nonlocal n; heads.append('<i style="--x:%.2f%%;--y:%.2frem;--r:%ddeg;--n:%d"></i>'%(x,y,r+(n*47)%17-8,n)); n+=1
    for a,b in zip(X,X[1:]):
        m=8; lines.append('M'+'L'.join('%.2f %.2f'%(a+(b-a)*i/24,1+4*sag*(i/24)*(1-i/24)) for i in range(25)))
        for i in range(m): t=(i+.5)/m; put(a+(b-a)*t,1+4*sag*t*(1-t),round(-26*(1-2*t)))
    for x in X[1:3]:
        lines.append('M%.2f 0L%.2f 8.6'%(x,x))
        for i in range(4): put(x+(.12 if i%2 else -.12),1.2+i*2.05,0)
    return '<span class="gar" aria-hidden="true"><svg viewBox="0 0 100 12" preserveAspectRatio="none">%s</svg>%s</span>'%(''.join(f'<path d="{l}"/>' for l in lines),''.join(heads))
def houses():
    D=programme(); o=[]; i=0
    for h,H in D['H'].items():
        L=[c for c in D['C'] if c['house']==h]; also=' '.join(f'<i lang="{a}">{E(b)}</i>' for a,b in H['also']); li=[]
        for c in L: li.append(comp(c,i,D['P'])); i+=1
        gar=garland() if h=='table' else ''
        o.append(f'<section class="hs" id="{h}" data-tone="{TONE[h]}" aria-labelledby="h-{h}">{gar}<h2 id="h-{h}">{E(H["name"])} {also}</h2><ol>\n'+'\n'.join(li)+'\n</ol></section>')
    return '\n'.join(o)
BED=[('impossible-bouquet',.80,-4),('a-thousand-flowers',.62,3),('one-page-two-worlds',.84,-2),('no-bigger-than-your-hand',.40,4),('a-window-for-two',.76,-5),('the-town-with-three-languages',.90,2),('the-next-praline',.66,-3),('the-fox-and-the-jackal',.94,1),('day-one',.47,0),('the-leap',.74,4),('a-word-for-belgium',.63,-4),('a-gift-of-thread',.60,3),('the-recipe-exchange',.80,-2),('sax-sitar-you',.78,3)]
def names(): return '<ul class="names">'+''.join(f'<li><a href="#{c["id"]}" data-id="{c["id"]}">{E(c["name"])}</a></li>' for c in programme()['C'])+'</ul>'
def bed():
    C={c['id']:c for c in programme()['C']}; return '<div class="bed" aria-hidden="true">'+''.join('<a href="#%s" data-id="%s" tabindex="-1" style="--x:%.3f;--h:%s;--r:%s;--rt:%s;--i:%d;--g:%.2f">%s</a>'%(I,I,.068+j*.868/13,h,r,FL[C[I]['flower']][2],(j*5)%14,.7+h*.8,flower(C[I]['flower']).replace('loading="lazy" ','')) for j,(I,h,r) in enumerate(BED))+'</div>'
def rooms():
    import belgium_street as S; return S.rooms({c['id']:c['name'] for c in programme()['C']})
def strip():
    import belgium_street as S; return S.strip()
def charter():
    import belgium_words as W; return W.charter(programme()['P'],STATUS)
def leaves():
    import belgium_words as W; return W.leaves()
def ask():
    import belgium_words as W; p=programme(); return W.ask(p['P'],p['C'],STATUS)
def boards():
    import belgium_words as W; return W.boards()
def road():
    import belgium_words as W, struct
    def size(n):
        b=open(os.path.join(DIR,'art','cut',n+'.webp'),'rb').read(64); t=b[12:16]
        if t==b'VP8X': return 1+int.from_bytes(b[24:27],'little'),1+int.from_bytes(b[27:30],'little')
        if t==b'VP8L': v=int.from_bytes(b[21:25],'little'); return (v&0x3fff)+1,((v>>14)&0x3fff)+1
        return struct.unpack('<HH',b[26:30])
    return W.road(size)
def tales():
    import belgium_tales as T; return T.tales(programme())
def ten():
    import belgium_tales as T; return T.ten()
def hung():
    import belgium_tales as T; return T.hung(programme())
def cloths():
    import belgium_six as X; return X.cloths()
def opening():
    import belgium_credits as K; return K.opening()
def ledger():
    import belgium_credits as K; return K.ledger()
import belgium_six as SIX_
MADE={**{n:getattr(SIX_,n) for n in SIX_.PARTS},'opening':opening,'ledger':ledger,'tales':tales,'ten':ten,'hung':hung,'houses':houses,'names':names,'bed':bed,'rooms':rooms,'strip':strip,'charter':charter,'leaves':leaves,'ask':ask,'boards':boards,'road':road}
def stamp(p):
    f=os.path.join(DIR,p+'.html'); s=old=open(f,encoding='utf-8').read()
    for k,fn in (('head',head),('top',top),('foot',foot)):
        s,n=re.subn(r'(<!--be:%s-->).*?(<!--/be:%s-->)'%(k,k),lambda m:m.group(1)+'\n'+fn(p)+'\n'+m.group(2),s,count=1,flags=re.S)
        if not n: sys.exit('%s has no <!--be:%s--> marker'%(p,k))
    for k in re.findall(r'<!--be:(\w+)-->',s):
        if k in MADE: s=re.sub(r'(<!--be:%s-->).*?(<!--/be:%s-->)'%(k,k),lambda m:m.group(1)+'\n'+MADE[k]()+'\n'+m.group(2),s,count=1,flags=re.S)
    if s!=old and '--check' not in sys.argv: open(f,'w',encoding='utf-8').write(s)
    return s!=old
def handbook():
    # the sources again, for docs/BELGIUM.md
    import belgium_sources as Q
    f=os.path.join(ROOT,'docs','BELGIUM.md'); old=open(f,encoding='utf-8').read(); s=re.sub(r'(<!--be:sources-->).*?(<!--/be:sources-->)',lambda m:m.group(1)+'\n'+Q.markdown()+m.group(2),old,count=1,flags=re.S)
    if s!=old and '--check' not in sys.argv: open(f,'w',encoding='utf-8').write(s)
    return s!=old
if __name__=='__main__':
    have=[p for p in PAGES if os.path.exists(os.path.join(DIR,p+'.html'))]; n=[p for p in have if stamp(p)]+(['docs/BELGIUM.md'] if handbook() else [])
    print('%d of %d pages %s%s'%(len(n),len(have),'differ' if '--check' in sys.argv else 'written',': '+', '.join(n) if n else ''))
    if n and '--check' in sys.argv: sys.exit(1)
