"""The Curiosity Exchange (folder belgium/): writes the shared head, header, menu and footer into its pages.

    python3 tools/site/belgium.py            write
    python3 tools/site/belgium.py --check    say what would change, write nothing

Titles, descriptions and the order of the menu live here. Everything between the <!--be:…--> markers in a page is
written by this script, so change it here and not in the page. While js/programme.js says status 'proposal' or
'closed' the pages ask search engines to stay away: a partnership is announced by the partners, not by a crawler."""
import html,os,re,sys
ROOT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); DIR=os.path.join(ROOT,'belgium')
SITE='https://inspiretalenthub.in/belgium/'; V='1'
STATUS=re.search(r"status:\s*'(\w+)'",open(os.path.join(DIR,'js','programme.js'),encoding='utf-8').read()).group(1)
# file: (title, description, name in the menu, colour of the browser bar)
PAGES={
 'index':('The Curiosity Exchange: Inspire Talent Hub and the Embassy of Belgium in India','Follow a blue bird through ten paper stories that Belgium and India have in common, and then enter one of fourteen competitions for school students.','The story','#eadcbc'),
 'competitions':('Choose a competition: The Curiosity Exchange','Fourteen competitions for Classes 6 to 12, each with its own flower: paint, thread, ink, tongues, stage, table and light. Put the ones you like in your vase.','Competitions','#eadcbc'),
 'collaboration':('The collaboration: Inspire Talent Hub and the Embassy of Belgium in India','Who is behind the Curiosity Exchange, what each side brings, and what Belgium and India have already made together since 1947, and long before.','The collaboration','#eadcbc'),
 'stories':('Ten stories with a twin: The Curiosity Exchange','The unicorn, the red thread, two leaping horses, the praline and the bowl of milk: all ten stories told plainly, with the places to read more.','Ten stories','#eadcbc'),
 'field-guide':('A field guide to two countries: The Curiosity Exchange','A street of paper houses from Belgium and India. Behind every door: how the two countries speak, govern, paint, draw comics, cook, sing and celebrate.','Field guide','#eadcbc'),
 'rules':('The rules: The Curiosity Exchange','Whose work it has to be, how it is judged, what happens to it afterwards, and how we look after the people who enter.','Rules','#eadcbc'),
 'questions':('Questions: The Curiosity Exchange','A fox asks, a jackal answers: who can enter, what it costs, what the Embassy does, and what happens after you have paid.','Questions','#eadcbc'),
 'register':('Write your letter: The Curiosity Exchange','Tell us who is going. One letter, for one student or a whole school.','','#eadcbc'),
 'payment':('Seal it: The Curiosity Exchange','Check the letter, look at the stamps, and press the seal to pay.','','#eadcbc'),
 'confirmed':('Your flower is in the carpet: The Curiosity Exchange','Your registration, to keep or to print.','','#eadcbc'),
 'credits':('Whose pictures these are: The Curiosity Exchange','Every engraving, painting, lace and flower on these pages, where it is kept, and who made it.','Credits','#eadcbc'),
}
MENU=['competitions','collaboration','field-guide','stories']; SMALL=['rules','questions','credits','index']
E=html.escape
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
<meta property="og:type" content="website"><meta property="og:site_name" content="The Curiosity Exchange"><meta property="og:locale" content="en_IN"><meta property="og:title" content="{E(t)}"><meta property="og:description" content="{E(dsc)}"><meta property="og:url" content="{u}"><meta property="og:image" content="{SITE}art/still/cover.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A blue bird beside an engraved vase of flowers and the words The Curiosity Exchange"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="fonts/fell.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/tiro.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/belgium.css?v={V}">
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="js/site.js?v={V}"></script>'''.replace('js/site.js?v='+V,'js/site.js')
def cur(p,q): return ' aria-current="page"' if p==q else ''
def pair(cls='pair'): return '<a class="%s" href="./" aria-label="The Curiosity Exchange, by Inspire Talent Hub and the Embassy of Belgium in India: start page"><span class="m"><img src="art/cut/ith-s.webp" alt="" width="110" height="132"><span class="x" aria-hidden="true">×</span><img src="art/cut/arms-s.webp" alt="" width="109" height="132"></span><span class="n" aria-hidden="true"><span>Inspire Talent Hub</span><span>Embassy of Belgium in India</span></span></a>'%cls
def top(p):
    nav=''.join(f'<a href="{url(q)}"{cur(p,q)}>{PAGES[q][2]}</a>' for q in MENU)
    li=lambda L:''.join(f'<li><a href="{url(q)}"{cur(p,q)}>{PAGES[q][2]}</a></li>' for q in L)
    return f'''<a class="skip" href="#main">Skip to content</a><noscript><p class="nojs">JavaScript is off, so nothing will move and you can’t register. Every story and every rule is still here to read.</p></noscript>
<header class="top">{pair()}<nav class="nav" aria-label="Main">{nav}</nav><a class="vase-b" href="competitions#/vase">{VASE}<b aria-hidden="true"></b><span class="vh">Your vase</span></a><a class="menu-b" href="#foot"><svg viewBox="0 0 26 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M1.500 3c7-2 16 1.500 23-.5M1.500 8.500c8 1.500 15-1.500 23 0M1.500 13.700c6-1.700 14 1.300 20-.2"/></svg>Menu</a></header>
<dialog class="fold" id="menu" aria-label="Menu"><div class="leaf"><div class="hd">{pair()}<button class="lnk" type="button" data-shut>Close</button></div><nav class="un" aria-label="Pages"><ul>{li(MENU[:2])}</ul></nav></div><div class="leaf"><ul>{li(MENU[2:])}<li><a href="competitions#/vase">Your vase</a></li></ul></div><div class="leaf sm"><ul>{li(SMALL)}<li><a href="/">Inspire Talent Hub</a></li><li><a href="/contact">Contact</a></li></ul></div></dialog>'''
def foot(p):
    li=lambda L:''.join(f'<li><a href="{url(q)}"{cur(p,q)}>{PAGES[q][2]}</a></li>' for q in L)
    note='<p class="slip-n">This is a proposal, made for the Embassy to look at. Nothing here has been announced yet: fees, dates and competitions can still change, and nobody can be charged.</p>' if STATUS=='proposal' else ''
    return f'''<footer class="foot" id="foot"><div class="wrap"><div class="in"><div><div class="em"><img src="art/cut/ith.webp" alt="Inspire Talent Hub" width="382" height="460" loading="lazy"><span aria-hidden="true">×</span><img src="art/cut/arms.webp" alt="Arms of the Kingdom of Belgium" width="378" height="460" loading="lazy"></div><p class="fell" style="font-size:1.6rem">The Curiosity Exchange</p><p>Inspire Talent Hub and the Embassy of Belgium in India</p>{note}</div><div><h2>Look round</h2><ul>{li(['index']+MENU)}</ul></div><div><h2>Good to know</h2><ul>{li(['rules','questions','credits'])}<li><a href="mailto:info@inspiretalenthub.in">Write to us</a></li><li><a href="/">Inspire Talent Hub</a></li></ul></div></div><ul class="fine"><li lang="nl">Eendracht maakt macht</li><li lang="fr">L’union fait la force</li><li lang="de">Einigkeit macht stark</li><li lang="hi">एकता में बल है</li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li><li><a href="/refund">Refunds</a></li><li><a href="/safety">Safety</a></li></ul></div></footer>'''
def stamp(p):
    f=os.path.join(DIR,p+'.html'); s=old=open(f,encoding='utf-8').read()
    for k,fn in (('head',head),('top',top),('foot',foot)):
        s,n=re.subn(r'(<!--be:%s-->).*?(<!--/be:%s-->)'%(k,k),lambda m:m.group(1)+'\n'+fn(p)+'\n'+m.group(2),s,count=1,flags=re.S)
        if not n: sys.exit('%s has no <!--be:%s--> marker'%(p,k))
    if s!=old and '--check' not in sys.argv: open(f,'w',encoding='utf-8').write(s)
    return s!=old
if __name__=='__main__':
    have=[p for p in PAGES if os.path.exists(os.path.join(DIR,p+'.html'))]; n=[p for p in have if stamp(p)]
    print('%d of %d pages %s%s'%(len(n),len(have),'differ' if '--check' in sys.argv else 'written',': '+', '.join(n) if n else ''))
    if n and '--check' in sys.argv: sys.exit(1)
