"""The parts every page shares: head tags, header, line-map menu and footer.

    python3 tools/site/stamp.py        writes them into every page again

Pages are ordinary HTML files. Edit the words in them directly; only the bits
between <!--chrome:x--> and <!--/chrome:x--> are looked after from here."""
import os,html,re
SITE='https://inspiretalenthub.in/'
V='1'                                   # raise this when the css or js changes, so browsers fetch it again
LINES=[
 ('Compete','var(--pink)',[('Competitions','competition.html'),('Talent Utsav 2026','talent-utsav.html'),('How it works','how-competitions-work.html'),('Judging','judging-process.html'),('Dates','events.html'),('Hall of Fame','hall-of-fame.html'),('Scholarships','scholarships.html')]),
 ('Learn','var(--teal-2)',[('Study Hub','study.html'),('Chapter notes','study-learn.html'),('Practice Arena','practice.html'),('Prep guide','competition-preparation-guide.html'),('Workshops','workshops.html'),('Resources','resources.html'),('Downloads','downloads.html')]),
 ('Results','var(--gold)',[('Find your result','student-portal.html'),('Verify a certificate','verifycertificate.html'),('Monsoon Minds 2026','championship.html'),('Back to School 2026','back-to-school.html'),('Success stories','success-stories.html')]),
 ('Take part','#a585ff',[('Schools','schools.html'),('Teachers','teachers.html'),('Parents','parent-guide.html'),('Ambassadors','campus-ambassador.html'),('Partners','partners.html'),('Careers','careers.html'),('Free stickers','join.html')]),
 ('About us','#5aa7f0',[('Our story','about.html'),('General J.J. Singh','message-for-participants.html'),('News','news.html'),('Media','media.html'),('Gallery','gallery.html'),('Impact','impact.html'),('Reviews','reviews.html'),('FAQ','faq.html'),('Contact','contact.html')]),
]
LEGAL=[('Privacy','privacy.html'),('Terms','terms.html'),('Refunds','refund.html'),('Cookies','cookies.html'),('Disclaimer','disclaimer.html'),('Safety','safety.html'),('Code of conduct','code-of-conduct.html'),('Security','security.html'),('Accessibility','accessibility.html'),('Technology','technology.html'),('All pages','sitemap.html')]
NAV=[('Competitions','competition.html'),('Study Hub','study.html'),('Results','student-portal.html'),('Schools','schools.html'),('About','about.html')]
# runs before anything is drawn: marks the page as scripted, and applies the two switches from the footer
START='''(d=>{const r=d.documentElement;r.classList.add('js');try{const p=JSON.parse(localStorage.getItem('ith_prefs')||'{}');if(p.plain)r.classList.add('plain-type');if(p.calm){r.classList.add('calm');const l=d.createElement('link');l.rel='stylesheet';l.href='assets/css/calm.css?v=VER';d.head.append(l);const m=matchMedia.bind(window);window.matchMedia=q=>/reduced-motion/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:m(q)}}catch(e){}})(document)'''
SWITCHES='<div class="switches"><button type="button" role="switch" aria-checked="false" data-pref="calm"><i></i>Less movement</button><button type="button" role="switch" aria-checked="false" data-pref="plain"><i></i>Plainer letters</button></div>'
e=lambda s: html.escape(s,quote=True)
def cur(p,h): return ' aria-current="page"' if p==h else ''
def og(path):
    n='og/%s.jpg'%path.replace('.html','').lower(); return n if os.path.exists(os.path.join(os.path.dirname(__file__),'..','..','assets',n)) else 'og-cover.jpg'
ALT={True:'The Blossom Express crossing a blocky island of cherry trees, with the words Your talent is going places',False:'A small blocky island from the Inspire Talent Hub world'}
def head(p):
    """p: dict(path,title,desc,robots,ld,css,js,pre,type)"""
    url=SITE+('' if p['path']=='index.html' else p.get('canon',p['path'])); t,d=e(p['title']),e(p['desc']); o=[]
    o.append('<meta charset="utf-8">'+('\n<base href="/">' if p.get('base') else '')+'\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
    o.append('<title>%s</title>\n<meta name="description" content="%s">'%(t,d))
    o.append('<meta name="robots" content="%s">'%p.get('robots','index,follow,max-image-preview:large'))
    if 'noindex' not in p.get('robots',''): o.append('<link rel="canonical" href="%s">'%url)
    o.append('<meta name="theme-color" content="%s">'%p.get('theme','#cfe6fb'))
    o.append('<link rel="icon" href="assets/icon.svg" type="image/svg+xml"><link rel="icon" href="assets/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="assets/icon-180.png"><link rel="manifest" href="manifest.webmanifest">')
    o.append('<meta property="og:type" content="website"><meta property="og:site_name" content="Inspire Talent Hub"><meta property="og:locale" content="en_IN">\n<meta property="og:title" content="%s"><meta property="og:description" content="%s">\n<meta property="og:url" content="%s"><meta property="og:image" content="%sassets/%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="%s">\n<meta name="twitter:card" content="summary_large_image">'%(t,d,url,SITE,og(p['path']),e(ALT[og(p['path'])=='og-cover.jpg'])))
    o.append('<link rel="preload" href="assets/fonts/jersey-10.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>')
    o.append('<link rel="stylesheet" href="assets/css/ith.css?v=%s">'%V+''.join('<link rel="stylesheet" href="assets/css/%s.css?v=%s">'%(c,V) for c in p.get('css',[])))
    o.append('<script>%s</script>'%START.replace('VER',V))
    o.append('<script src="assets/js/site.js?v=%s" defer></script>'%V)
    return '\n'.join(o)
def brand(p): return '<a class="brand" href="./"%s aria-label="Inspire Talent Hub, home"><i class="mark"></i><span><span>Inspire</span><span>Talent Hub</span></span></a>'%cur(p,'index.html')
def top(p,dark=False):
    n=''.join('<a href="%s"%s>%s</a>'%(h,cur(p,h),t) for t,h in NAV)
    return '''<a class="skip" href="#main">Skip to content</a><noscript><p class="nojs">JavaScript is off, so the parts you’d click or play with won’t respond. Everything you’d read is here.</p></noscript>
<header class="top%s">%s
<nav class="nav" aria-label="Main">%s</nav>
<a class="btn btn-s btn-gold" href="talent-utsav.html">Register</a>
<a class="menu-b" href="sitemap.html" aria-haspopup="dialog"><i></i>Menu</a>
</header>'''%(' on-dark' if dark else '',brand(p),n)
def lines(p,h='h2'):
    return '<div class="lines">'+''.join('<div class="line" style="--l:%s"><%s>%s</%s><ul>%s</ul></div>'%(c,h,n,h,''.join('<li><a href="%s"%s>%s</a></li>'%(u,cur(p,u),t) for t,u in L)) for n,c,L in LINES)+'</div>'
def foot(p):
    col=lambda n,c,L: '<div><h2>%s</h2><ul>%s</ul></div>'%(n,''.join('<li><a href="%s"%s>%s</a></li>'%(u,cur(p,u),t) for t,u in L))
    crew=''.join('<button type="button" data-say="%s"%s><img src="assets/art/%s.webp" alt="%s" width="%d" height="%d" loading="lazy"></button>'%(e(s),' class="fly"' if 'sol' in i else '',i,a,w,h) for i,a,w,h,s in [
        ('orin-scout','Orin the owl',280,440,'I’m Orin. I look a long way ahead, so you know what’s coming.'),
        ('pip-wave','Pip the fox',240,440,'Pip here! First stop: pick one competition. Just one.'),
        ('sol-fly','Sol the hummingbird',520,300,'Sol, special delivery. Your certificate has its own ID, you know.'),
        ('moss-inspect','Moss the turtle',292,440,'Moss. I check things twice. Read the rules once, at least.'),
        ('coon-cheer','A raccoon, cheering',358,440,'You made it to the bottom! Not many do.'),
        ('cub-sit','A polar bear cub, sitting',328,408,'…')])
    return '''<footer class="ground">
<div class="turf" aria-hidden="true"></div><div class="crew">%s</div>
<div class="layer dirt"><div class="wrap veins">%s</div></div>
<div class="layer stone"><div class="wrap strata"><p class="d2">Great things start with you.</p><ul class="reach"><li><a href="mailto:info@inspiretalenthub.in">info@inspiretalenthub.in</a></li><li><a href="https://www.instagram.com/inspiretalenthub" rel="noopener">Instagram</a></li><li><a href="contact.html">Contact</a></li></ul></div></div>
<div class="layer bed"><div class="wrap">%s<ul class="fine">%s</ul><p>© 2026 Inspire Talent Hub. Payments by Razorpay: cards, UPI, net-banking and international cards.</p></div></div>
</footer>
<dialog class="map" id="map" aria-label="Menu"><div class="map-in"><div class="map-top">%s<button class="menu-b" type="button" data-close><i class="x"></i>Close</button></div>%s<p class="map-fine">%s</p></div></dialog>'''%(crew,''.join(col(*L) for L in LINES[:4]),SWITCHES,''.join('<li><a href="%s"%s>%s</a></li>'%(u,cur(p,u),t) for t,u in LEGAL),brand(p),lines(p),' '.join('<a href="%s">%s</a>'%(u,t) for t,u in LEGAL))
def page(p,main):
    ld=''.join('\n<script type="application/ld+json">%s</script>'%x for x in p.get('ld',[]))
    js=''.join('\n<script type="module" src="assets/js/%s?v=%s"></script>'%(j,V) for j in p.get('mod',[]))+''.join('\n<script src="%s" defer></script>'%j for j in p.get('js',[]))
    return '''<!DOCTYPE html>
<html lang="en-IN">
<head>
<!--chrome:head-->
%s
<!--/chrome:head-->%s%s
</head>
<body%s>
<!--chrome:top-->
%s
<!--/chrome:top-->
%s
<!--chrome:foot-->
%s
<!--/chrome:foot-->
</body>
</html>
'''%(head(p),ld,js,' class="%s"'%p['cls'] if p.get('cls') else '',top(p['path'],p.get('dark')),main.strip(),foot(p['path']))
