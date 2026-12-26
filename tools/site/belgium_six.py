"""The start page: the six competitions on their cloths, written out from js/programme.js (SIX and SEASON),
so that they can be read, found and printed without scripts. js/home.js adds what moves."""
import html,json,os,subprocess
E=html.escape; TBA='To be announced'; PARTS=['cloths','swatches','prizes','quilt','how','fair','schools','shelf','asked','finale']       # what the page has a place for: <!--be:name-->
ROOT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
def data():
    src=os.path.join(ROOT,'belgium','js','programme.js').replace('\\','/'); js='import * as P from "file://%s"; console.log(JSON.stringify({S:P.SEASON,X:P.SIX,P:P.PROGRAMME}))'%src
    return json.loads(subprocess.run(['node','--input-type=module','-e',js],capture_output=True,text=True,check=True).stdout)

ALT={'policy':'A Belgian belfry in four storeys, printed in yellow and red on indigo cloth, with flowering branches growing out of it.',
 'quiz':'Two cranes face each other on madder red cloth: the grey crane of Belgium and the sarus crane of India.',
 'poetry':'A lit candle on turmeric yellow cloth, with marigolds and roses growing round its foot.',
 'music':'A saxophone and a sitar on rani pink cloth, with a branch of flowers growing between them.',
 'comic':'Three comic panels on leaf green cloth. A lion asks for waffles, a peacock offers jalebis, and the last speech bubble is empty.',
 'speaking':'A rooster on saffron cloth crows a branch full of flowers.'}
def facts(c): return '<ul class="fx">%s</ul>'%''.join(f'<li>{E(f)}</li>' for f in c['facts'])
def chips(L,cls=''): return '<div class="chips%s" role="group">%s</div>'%(cls,''.join(f'<button type="button" class="chip">{E(q)}</button>' for q in L))

# what you can try on each cloth
def policy(c):
    t=c['tries'][0]; fl=''.join(f'<li><b>{E(a)}</b><span>{E(b)}</span></li>' for a,b in zip(c['floors'],t['a']))
    return f'<h3>{E(c["ask"])}</h3>{chips([t["q"] for t in c["tries"]])}<ol class="floors">{fl}</ol><small>{E(c["note"])}</small>'
def quiz(c):
    qa=''.join(f'<details><summary>{E(t["q"])}</summary><p>{E(t["say"])}</p></details>' for t in c['tries'])
    return f'<h3>{E(c["ask"])}</h3><div class="ask">{qa}</div>'
def poetry(c): return f'<h3><label for="verse">{E(c["ask"])}</label></h3><p class="couplet"><input id="verse" type="text" maxlength="80" autocomplete="off" spellcheck="false"><span class="given">{E(c["line"])}</span></p><small>{E(c["note"])}</small>'
def music(c): return f'<h3>{E(c["ask"])}</h3><div class="keys" role="group" aria-label="Five notes">%s</div><p>{E(c["note"])}</p>'%''.join(f'<button type="button" class="chip" data-n="{i}">{E(n)}</button>' for i,(n,_) in enumerate(c['notes']))
def comic(c): return f'<h3>{E(c["ask"])}</h3><p>{E(c["note"])}</p>'
def speaking(c): return f'<h3>{E(c["ask"])}</h3><p class="topic">{E(c["topics"][0])}</p><div class="row"><button type="button" class="btn s go">Start the minute</button><button type="button" class="lnk another">Another topic</button></div><small>{E(c["note"])}</small>'
def pins(c):
    I=c['id']
    if I=='music': return ''.join(f'<div class="at note" data-u=".42,.985" data-up=".50,.985" data-at="music:t{t}"><button type="button" data-n="{i}" tabindex="-1" aria-hidden="true">{E(n)}</button></div>' for i,((n,_),t) in enumerate(zip(c['notes'],(3,2,6,4,1))))
    if I=='comic': return ''.join(f'<div class="at bub b{i}" data-u="{.40+i*.07:.2f},.985" data-at="comic:b{i}"><p>{E(t)}</p></div>' for i,t in enumerate(c['talk']))+'<div class="at bub b2" data-u=".54,.985" data-at="comic:b2"><textarea rows="2" maxlength="46" aria-label="What does the last bubble say?" placeholder="Write here"></textarea></div>'
    if I=='speaking': return ''.join(f'<div class="at crow" data-u="{.34+i*.05:.2f},.985" data-at="speaking:{x},{y}"><b lang="{l}">{E(w)}</b></div>' for i,((l,w),(x,y)) in enumerate(zip(c['crow'],((-.38,-.93),(.36,-.97),(.10,-.70),(.56,-.47)))))
    return ''
TRY={'policy':policy,'quiz':quiz,'poetry':poetry,'music':music,'comic':comic,'speaking':speaking}
def cloths():
    o=[]
    for c in data()['X']:
        I=c['id']; o.append(f'''<article class="st" data-st="{I}" aria-labelledby="t-{I}"><i class="mark" id="{I}"></i><img class="still" src="art/still/y-{I}.webp" alt="{E(ALT[I])}" width="900" height="900" loading="lazy">
<div class="beat say" data-u=".045,.92"><div class="a"><h2 id="t-{I}">{E(c['title'])}</h2><p>{E(c['say'])}</p>{facts(c)}</div><div class="b">{TRY[I](c)}</div></div>{pins(c)}</article>''')
    return '\n'.join(o)
# the prizes: js/worlds/coins.js has the same times (AT)
TIMES={'herd':(.004,.138),'cash':(.166,.292),'medals':(.318,.442),'gifts':(.466,.592),'proof':(.616,.722),'wall':(.746,.852),'all':(.892,1.4)}
def prizes():
    S=data()['S']; pool=E(S['pool'] or TBA); W=[('herd','A thousand cows, gold on their horns','That’s what King Janaka offers the wisest person in the room, in one of the oldest stories in India. In Antwerp, in 1561, the poets’ guilds of Brabant competed for silver. We’ve kept the gold and the silver. The cows stay where they are.',''),
     ('cash','Cash prizes','One prize pool, shared out over all six competitions.',f'<p class="pool"><b>{pool}</b> <span>prize pool</span></p>' if S['pool'] else f'<p class="pool">Prize pool: <b>{pool[0].lower()+pool[1:]}</b></p>'),
     ('medals','Gold, silver, bronze','A medal each for the first three in every competition. The lion, the peacock and the crane come with it.',''),
     ('gifts','Gifts from both countries','We’re hoping for chocolate.',''),
     ('proof','A certificate for everybody','Everyone who takes part gets one, with a number that anyone can check online. Winners get theirs on paper as well.',''),
     ('wall','One evening on a wall','We’d like to hang up the best work for a night and invite the people who made it. That’s one of the things we’re still working out with the Embassy.',''),
     ('all','Six competitions, one pile of prizes','How much is in the pool and when registration opens: you’ll read both here first.','<div class="row"><a class="btn hot" href="mailto:info@inspiretalenthub.in?subject=The%20Curiosity%20Exchange%3A%20tell%20me%20when%20it%20opens">Tell me when it opens</a><a class="btn" href="#how">How it works</a></div>')]
    b=''.join(f'<div class="beat prize z-{i}" data-t="{TIMES[i][0]},{TIMES[i][1]},.012"><h2>{E(h)}</h2><p>{E(p)}</p>{x}</div>\n' for i,h,p,x in W)
    return '<img class="still" src="art/still/y-coins.webp" alt="Gold, silver and bronze coins hang on red threads in front of an indigo cloth painted with golden and sky-blue cows. One coin turns out to be chocolate." width="1200" height="900" loading="lazy">\n'+b+''.join(f'<div class="at tag" data-t=".905,1.4,.02" data-at="low:{i}" aria-hidden="true"><b>{E(n)}</b></div>' for i,n in enumerate(('Cash prizes','Medals','Gifts','Certificates','An evening on the wall')))
def swatches(): return '<ul class="six">%s</ul>'%''.join(f'<li><a href="#{c["id"]}" class="d-{c["id"]}">{E(c["name"])}</a></li>' for c in data()['X'])

MAIL='mailto:info@inspiretalenthub.in?subject='+'The Curiosity Exchange: '.replace(' ','%20').replace(':','%3A')
# ---- the quilt: 23 patches and an empty one. CH = Cooper Hewitt, MET = Metropolitan Museum, '' = woven for this page with tools of my own (docs/BELGIUM.md)
CH,MET='Real cloth, now in the Cooper Hewitt in New York.','Real cloth, now in the Metropolitan Museum in New York.'
QUILT=[('kashmir','Kashmir','A scrap of a shawl from the 1850s to 1870s.',CH),('kullu','Kullu, Himachal Pradesh','The edge of a shawl: bright shapes, all of them straight.',''),('punjab','Punjab','Embroidery from the 1800s.',CH),('lucknow','Lucknow, Uttar Pradesh','Chikan: white thread, and tiny holes made by pushing the threads apart.',''),('assam','Assam','The red end of a gamosa, a cloth you give to somebody you respect.',''),('manipur','Manipur','Moirang phee. The steps are said to be the teeth of a python god.',''),
 ('jamnagar','Jamnagar, Gujarat','Bandhani: every dot was a knot, tied by hand before the cloth was dyed.',''),('jaipur','Jaipur, Rajasthan','Printed cotton, somewhere between the 1770s and the 1820s.',CH),('banaras','Varanasi, Uttar Pradesh','Brocade: silk, with gold thread woven in.',''),None,('bengal','Bengal','An embroidered coverlet from the 1600s.',CH),('nilgiris','The Nilgiris, Tamil Nadu','Toda embroidery: red and black on white, counted thread by thread.',''),
 ('gujarat-patola','Gujarat','Patola silk from the late 1700s, with an elephant whose threads were dyed before they were woven.',MET),('burhanpur','Burhanpur, Madhya Pradesh','The inside of a tent, painted between 1700 and 1740.',MET),('pochampally','Pochampally, Telangana','Ikat: the yarn is dyed first, so every edge shivers a little.',''),('odisha','Sambalpur, Odisha','Fish, shells and flowers, tied into the threads before they reach the loom.',''),('maharashtra','Maharashtra','A piece of a sari from the 1700s.',CH),('gujarat','Gujarat, again','A bedcover from the early 1700s, embroidered in silk.',MET),
 ('goa','Goa','The red check of the Kunbi sari.',''),('karnataka','Karnataka','Kasuti: temple towers and elephants, in thread.',''),('golconda','Golconda, Telangana','A small cover painted by hand, about 1640 to 1650.',MET),('kerala','Kerala','Kasavu: plain cotton and one gold border. That’s all it needs.',''),('kanchi','Kanchipuram, Tamil Nadu','Silk. The border is woven by itself and then locked on.',''),('coromandel','The Coromandel Coast','Cotton painted by hand in the 1700s.',CH)]
def quilt():
    li=''
    for q in QUILT:
        if not q: li+='<li class="mine"><button type="button" data-p="Yours" data-c="This patch is still empty."><span class="vh">An empty patch, for your town</span></button></li>'; continue
        k,a,b,c=q; c=c or 'Woven for this page, thread by thread, on a computer.'
        li+=f'<li><button type="button" data-p="{E(a)}" data-c="{E(b)} {E(c)}"><img src="art/cotton/q/{k}.webp" srcset="art/m/cotton/q/{k}.webp 240w, art/cotton/q/{k}.webp 440w" sizes="(max-width:819px) 23vw, 11vw" width="440" height="440" alt="" loading="lazy"><span class="vh">{E(a)}: {E(b)}</span></button></li>'
    return f'''<div class="qt"><h2 id="h-quilt">All of India on one quilt</h2><p>Everything happens online, so it makes no difference whether you live in Kargil or in Kanyakumari. Classes 6 to 12, any school, any board.</p><p>Twenty-three patches don’t make a country. The empty one is yours.</p></div>
<div class="qw"><div class="qk"><ul class="patches">{li}</ul></div></div>
<div class="qf"><form class="town"><label for="town">Where are you?</label><span><input id="town" type="text" maxlength="22" autocomplete="off" spellcheck="false" placeholder="Your town or village"><button class="btn s hot">Sew it on</button></span></form><p class="cap" role="status"><b>Press a patch</b> <span>and it tells you where it’s from.</span></p></div>'''

# ---- how it works: four prints from four wooden blocks
STEPS=[('Choose','One competition or several. On your own, or with friends where teams are allowed.'),('Register','A parent, a guardian or a teacher signs you up. ₹{fee} a student for each competition, and {off}% less for a school with {n} or more.'),('Make it, send it','You get the whole brief and a closing date. Work by hand, on a screen or at the kitchen table, and send us a photo, a file or a recording.'),('Hear from us','You get your marks, a few lines about your work, and a certificate that anyone can check.')]
def how():
    d=data(); S,P=d['S'],d['P']; f=lambda t:E(t.format(fee=P['fee'],off=P['schoolOff'],n=P['schoolFrom'])); T=lambda v:E(v or TBA)
    li=''.join(f'<li class="k{i}"><button type="button" class="pr"><i></i><img class="bk" src="art/cotton/b-back.webp" width="440" height="440" alt="" loading="lazy"><span class="vh">Print it again</span></button><h3>{E(a)}</h3><p>{f(b)}</p></li>' for i,(a,b) in enumerate(STEPS))
    return f'''<h2 class="wrap" id="h-how">How it works</h2><div class="strip"><ol class="steps">{li}</ol></div>
<div class="wrap below"><dl class="dates"><div><dt>Registration opens</dt><dd>{T(S["opens"])}</dd></div><div><dt>Last day to send it in</dt><dd>{T(S["closes"])}</dd></div><div><dt>Results</dt><dd>{T(S["results"])}</dd></div></dl>
<figure class="real"><img src="art/cotton/b-real.webp" width="560" height="560" alt="A square block of dark carved wood. An elephant stands in a frame of tiny circles." loading="lazy"><figcaption>Our third print is a copy of this block. It was carved in India in the 1800s for printing cloth, and it’s in the Cooper Hewitt in New York now.</figcaption></figure></div>'''

# ---- fair: the certificate unrolls, and has marks on the back
MARKS=[('The story',30,26),('The drawing',25,21),('The idea',25,23),('The panel without words',20,18)]
def fair():
    rows=''.join(f'<tr><th scope="row">{E(a)}</th><td>{g}</td><td>{m}</td></tr>' for a,m,g in MARKS); tot=sum(g for *_,g in MARKS); assert sum(m for _,m,_ in MARKS)==100
    return f'''<div class="wrap duo"><div class="ft"><h2 id="h-fair">Marked by number, not by name</h2><p>The judges get an entry with a number on it. Your name, your town and your school stay with us.</p><p>The marks stand next to every competition before you start, and they always add up to 100. When two entries are close, both are read a second time.</p><p>Everybody gets their marks back, with a few lines about the work. And everybody gets one of these.</p>
<div class="nm"><label for="who">Try it on. What’s your name?</label><input id="who" type="text" maxlength="28" autocomplete="off" spellcheck="false"></div><div class="row"><button type="button" class="btn s turn" aria-pressed="false">Turn it over</button><a href="rules">Read the rules</a><a href="/verifycertificate">Check a real certificate</a></div></div>
<div class="cert"><div class="rod"></div><div class="sheet"><div class="side front"><span class="edge"></span><p class="c1">The Curiosity Exchange</p><p class="c2">This is to say that</p><p class="c3"><output for="who">Your Name</output></p><p class="c4">sat down, made a comic on one page, and sent it in on time.</p><p class="c5">Inspire Talent Hub with the Embassy of Belgium in India</p><p class="c6">Number <b>0000 0000</b></p><b class="spec">Specimen</b></div>
<div class="side back" aria-label="The back of the certificate: an example of the marks"><span class="edge"></span><p class="c1">What the judges wrote</p><table><thead><tr><th scope="col"><span class="vh">For</span></th><td>marks</td><td>out of</td></tr></thead><tbody>{rows}</tbody><tfoot><tr><th scope="row">Altogether</th><td>{tot}</td><td>100</td></tr></tfoot></table><p class="c4">“Your elephant says more in the panel without words than everybody else in the other three. Give him more room next time.”</p><p class="c6">An example, so that you know what to expect</p></div></div><div class="roll"></div></div></div>'''

# ---- a class, holding hands
KIDS='''<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
<symbol id="kid0" viewBox="0 0 64 120"><path d="M0 49 20 39.500q12-4 24 0L64 49v6.500L44.500 49l2 11L60 96H4l13.500-36 2-11L0 55.500z"/><circle cx="32" cy="18" r="11.500"/><path d="M21 14q-8 8-6 25l5 1q-2-12 3-20zM43 14q8 8 6 25l-5 1q2-12-3-20z"/><path d="M21 98h8v19h-11v-4.500h3zM35 98h8v14.500h3V117H35z"/><g class="cut"><path d="M9 88h46l1 3H8z"/><circle cx="16" cy="81" r="2"/><circle cx="24" cy="81" r="2"/><circle cx="32" cy="81" r="2"/><circle cx="40" cy="81" r="2"/><circle cx="48" cy="81" r="2"/><circle cx="32" cy="54" r="2"/><circle cx="32" cy="61" r="2"/></g></symbol>
<symbol id="kid1" viewBox="0 0 64 120"><path d="M0 49 20 39.500q12-4 24 0L64 49v6.500L45.500 50 47 80H17l1.500-30L0 55.500z"/><circle cx="32" cy="18.500" r="11.500"/><path d="M20 15Q24 4 35 5.500 45 7 44 16q-9-6-24-1z"/><path d="M18.500 82h12L29 117H17v-4.500h4zM33.500 82h12L43 112.500h4V117H35z"/><g class="cut"><path d="M31 43h2v20h-2zM18.500 73h27l.2 2.600H18.300z"/></g></symbol>
<symbol id="kid2" viewBox="0 0 64 120"><path d="M0 49 21 39.500q11-4 22 0L64 49v6.500L44 49l1 9 8 32H11l8-32 1-9-20 6.500z"/><path d="M32 5q15 0 14.500 15 0 7-1.500 11-4-3-3.500-10-8 1-12-4-3 6-7 7 0 5-3.500 7-1.500-5-1.500-11Q17.500 5 32 5z"/><circle cx="32" cy="19.500" r="10.500"/><path d="M21.500 92h7.500v25H18v-4.500h3.500zM35 92h7.500v20.500H46V117H35z"/><g class="cut"><path d="M20 56h24l.6 3H19.400zM16 78h32l.8 2.600H15.200zM14.500 84h35l.6 2.600H13.900z"/></g></symbol>
<symbol id="kid3" viewBox="0 0 64 120"><path d="M0 49 20 39.500q12-4 24 0L64 49v6.500L45 50v20H19V50L0 55.500z"/><circle cx="32" cy="18.500" r="11.500"/><path d="M18 15q1-10 14-10t14 10z"/><path d="M19 72h26l1 20H34l-2-11-2 11H18z"/><path d="M20 94h7.500v23H17v-4.500h3zM36.500 94H44v18.500h3V117H36.500z"/><g class="cut"><path d="m20 41 25 24-1.800 2L18.500 43z"/><circle cx="32" cy="27" r="0"/></g></symbol>
<symbol id="kid4" viewBox="0 0 64 120"><path d="M0 49 20 39.500q12-4 24 0L64 49v6.500L45 50l-1 24h12v22h-7V82H18l2-32L0 55.500z"/><circle cx="32" cy="18.500" r="11.500"/><path d="M20.500 15Q22 5 32 5q11 0 11.500 10Q34 8 20.500 15z"/><path d="M27 73a22 22 0 1 1 0 44 22 22 0 0 1 0-44zm0 6a16 16 0 1 0 0 32 16 16 0 0 0 0-32z" fill-rule="evenodd"/><path d="M25.700 80h2.600v30h-2.600zM12 93.700h30v2.600H12z"/><circle cx="52" cy="111" r="6"/><path d="M49 98h14v5H49z"/></symbol>
</defs></svg>'''
def schools():
    P=data()['P']; n=28; full=n*P['fee']; cut=full*(100-P['schoolOff'])//100; R=lambda v:'₹'+f'{v:,}'
    ch=''.join(f'<svg class="kid{" in" if i<n else ""}" style="--i:{i}"><use href="#kid{"01231032102301420132013210230124010231201302143021032013"[i%55]}"/></svg>' for i in range(60))
    return KIDS+f'''<div class="wrap"><h2 id="h-schools">Bring the whole class</h2><p class="lede">One teacher signs up everybody. From {P["schoolFrom"]} students on, each place costs {P["schoolOff"]}% less.</p></div><div class="chain" aria-hidden="true">{ch}</div>
<div class="wrap sum"><div class="slide"><label for="many">How many of you are there?</label><input id="many" type="range" min="1" max="60" value="{n}"></div><p class="tot" role="status"><b>{n}</b> <span>places</span> <b class="pay">{R(cut)}</b> <s>{R(full)}</s></p><p class="nb">{R(P["fee"])} a place in one competition. The fee is part of the proposal, so it can still change.</p><a class="btn" href="{MAIL}our%20school">Write to us about your school</a></div>'''

# ---- the shelf: every bolt is a door. The strips are real cloth (docs/BELGIUM.md)
BOLTS=[('While the dye dries',[('history','history','Two countries, one history','Fly through paintings, tapestries, maps, a comic and a box of pralines.'),('guide','field-guide','The field guide','A street of eleven paper houses. Every one of them opens.'),('tales','stories','Ten stories','A fox, a jackal, a flying horse and the people who told us about them.'),('both','collaboration','The two of us','What the Embassy brings, what we bring, and what we’d love to do together.')]),
 ('More from Inspire Talent Hub',[('study','/study','Study Hub','Free notes, flashcards, timed tests and papers to print, for CBSE and ICSE.'),('utsav','/talent-utsav','Talent Utsav','Inspire Talent Hub’s own season of competitions.'),('monsoon','/student-portal','Monsoon Minds','The results of the last season are out.'),('verify','/verifycertificate','Check a certificate','Type in the number and see whether it’s real.'),('stickers','/join','Free stickers','Join Inspire Talent Hub and ask for some.')])]
def shelf():
    o='';n=0
    for h,L in BOLTS:
        li=''
        for k,u,a,b in L: li+=f'<li class="bolt b-{k}{" open" if not n else ""}"><a href="{u}"><img src="art/cotton/s-{k}.webp" srcset="art/m/cotton/s-{k}.webp 800w, art/cotton/s-{k}.webp 1600w" sizes="100vw" width="1600" height="356" alt="" loading="lazy"><span class="tag2"><b>{E(a)}</b><em>{E(b)}</em></span></a></li>'; n+=1
        o+=f'<h2 class="wrap">{E(h)}</h2><ul class="bolts">{li}</ul>'
    return o

def asked():
    P=data()['P']; Q=[('Who’s allowed in?','Anybody in Classes 6 to 12, from any school, any board and any town. If you’ve got a cousin in Ghent, bring them along.'),('What does it cost?',f'₹{P["fee"]} a student for each competition. The certificate and the feedback are included. Schools with {P["schoolFrom"]} students or more pay {P["schoolOff"]}% less. Nobody can pay yet, because the fee and the dates still have to be agreed.'),('How do we pay when it opens?','A parent, a guardian or a teacher pays by card, UPI or net banking. Razorpay looks after the card details, so we never get to see them.'),('May I use AI?','No. What an AI writes, draws or composes isn’t your work. Where a small job is allowed, such as checking your spelling, the competition says so.'),('In which language?','English or Hindi, whenever there’s something to write or say. A poem may be in your own language too, if you add a translation.'),('Whose is it afterwards?','Yours. Whatever you make stays yours. We may show it, with your name next to it.'),('Is the Embassy really in on this?','Not yet. This whole website is a proposal, made for the Embassy of Belgium to look at. If they say yes, you’ll read it here.')]
    return '<div class="wrap duo"><div><h2 id="h-ask">Before you ask</h2><p class="lede">A fox has asked us everything else.</p><a href="questions">All twenty questions</a></div><div class="qs">'+''.join(f'<details name="ask"><summary>{E(a)}</summary><p>{E(b)}</p></details>' for a,b in Q)+'</div></div>'

FL=[('c-rosep',460,444),('c-carn',560,521),('c-gold',600,544),('c-pink',600,544),('c-plum',560,596),('c-red',600,544),('c-frill',640,586)]   # width and height of the pictures
def finale():
    w=''.join(f'<div class="dye y{i}"><i></i></div>' for i in range(6)); fl=''.join(f'<img class="fl f{i}" src="art/cotton/{n}.webp" alt="" width="{w_}" height="{h_}" loading="lazy">' for i,(n,w_,h_) in enumerate(FL))
    return f'<div class="vat" aria-hidden="true">{fl}{w}</div><div class="wrap last"><h2 id="h-last">The cloth is dyed. Now make something of it.</h2><div class="row"><a class="btn hot" href="#six">Choose a competition</a><a class="btn" href="{MAIL}tell%20me%20when%20it%20opens">Tell me when it opens</a></div></div>'
