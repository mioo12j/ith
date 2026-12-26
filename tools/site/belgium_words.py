"""The words of the reading pages of the Curiosity Exchange: the charter (rules), the fox and the jackal (questions), the ten stories and the credits.
belgium.py calls the functions below for the <!--be:…--> markers in those pages. Sources for every fact are in docs/BELGIUM.md.
Fees come from js/programme.js. While its status is 'proposal' the pages say so; when it says 'open' those sentences go."""
import html
E=html.escape
def rs(n): return '₹'+f'{n:,}'

# ---- the charter -------------------------------------------------------------------------------------------------------------
# id, seal, title, text. {fee} {from} {off} are filled in from the programme
WE=[('yours','quill','It stays yours','You made it, so you own it, before and after. Sending it in also lets us show it, always with your name under it. The <a href="/terms">terms</a> say how far that goes.'),
 ('names','eye','We read the work, not the name','Judges get a number. They don’t see who you are, which school you go to or how far away you live. Close scores are read a second time.'),
 ('marks','scales','You can see the scales','How a competition is marked stands next to it from the first day, and the marks add up to a hundred. Nobody moves them while you’re painting.'),
 ('answer','letter','Everybody gets an answer','Win or lose, you get feedback and a certificate that anyone can check online. Winners get one on paper as well.'),
 ('price','rupee','The price is the price','{fee} a student for each competition, and {off}% less for a school with {from} or more. What you see before you pay is everything you pay. Once it’s paid we can’t refund it, apart from the few cases in the <a href="/refund">refund policy</a>, so do look twice.'),
 ('care','umbrella','We look after you','No public profile, no chat, no interviews, no public vote. We don’t sell, rent or trade anybody’s details. And nobody gets into trouble for telling us that <a href="/safety">something feels wrong</a>.')]
YOU=[('own-work','hand','Make it yourself','You, and your team if you have one. Grown-ups may explain, ask questions and bring tea. They may not write, draw, stitch or mend any of it. Nor may a machine: what an AI made isn’t yours, however many words you change.'),
 ('sources','bee','Say which flower it’s from','Borrowed a tune, a pattern, a photograph, a line from a poem? Bees do it too. Say whose it is, and borrow only what you’re allowed to.'),
 ('crumbs','pencil','Keep the crumbs','Sketches, drafts, wrong turns, stitches you had to pull out again. We may ask to see them. They’re the best proof that it grew in your own head.'),
 ('company','birds','Be good company','Jokes are welcome. Making fun of people for where they come from, how they speak or what they believe isn’t. That goes for both countries.'),
 ('crowns','crown','Leave the crowns alone','The royal arms of Belgium, the Embassy’s emblem and India’s State Emblem have laws of their own. Admire them, and leave them out of your entry.'),
 ('time','glass','Be on time','The last minute is the same for everybody, in Guwahati and in Ghent. Don’t wait for it. That’s when the internet goes out for a walk.')]
SMALL=[('Who can come','Students in Classes {lo} to {hi}, from any board and in any medium. The Town with Three Languages starts at Class 8: it takes three people and some patience.'),
 ('Who signs','A parent, a guardian or a teacher. Somebody who’s allowed to register and pay for you.'),
 ('If a rule gets broken','An honest mistake is treated as one. Somebody else’s work means the entry is out, and the certificate with it.'),
 ('If we get it wrong','Write and tell us exactly what happened. We can’t change a result as a favour, but if something really went wrong we judge it again, by the same marks.')]
OPEN_ENDS=('What isn’t sealed yet','The dates, the prizes, the judges, and what the Embassy would like to bring. That’s what this proposal is for.')
LEAVES=['You own a house and land here, and you know the sacred books? Then your name may go in. (That left a lot of people out.)','Younger than thirty-five? Older than seventy? Not this time.','You sat on a committee in the last three years? Let somebody else have a go.','You never showed the village your accounts? Out. And your relatives with you.','You’re drawn! You have three hundred and sixty days. Then everybody starts again.']
def art(a,f): i,s,t,x=a; return f'<li id="{i}"><img src="art/cut/s-{s}.webp" alt="" width="240" height="240" loading="lazy" decoding="async"><h3>{t}</h3><p>{x.format(**f)}</p></li>'
def charter(P,status):
    f={'fee':rs(P['fee']),'from':P['schoolFrom'],'off':P['schoolOff'],'lo':P['classes'][0],'hi':P['classes'][1]}
    small=''.join(f'<div><dt>{a}</dt><dd>{b.format(**f)}</dd></div>' for a,b in SMALL+([OPEN_ENDS] if status=='proposal' else []))
    ini=lambda c,fl,w,h: f'<span class="ini {fl}" aria-hidden="true"><b>{c}</b><img src="art/cut/f-{fl}.webp" alt="" width="{w}" height="{h}" loading="lazy"></span>'
    # the seals along the lower edge: ours and yours by turns, and one cord that is still free
    row=[x for p in zip(WE,YOU) for x in p]; n=len(row)+(status=='proposal'); L=(2.6,6.4,3.8,8.2,5.1,7.4); o=[]
    if status=='proposal': row.insert(6,None)
    for k,a in enumerate(row):
        st=f'style="--x:{(k+.5)/n*100:.2f}%;--l:{L[k%6]};--k:{k%3}"'
        o.append(f'<a class="sl" href="#{a[0]}" tabindex="-1" {st}><i></i><img src="art/cut/s-{a[1]}.webp" alt="" width="240" height="240" loading="lazy"><span>{a[2]}</span></a>' if a else f'<span class="sl free" {st}><i></i><b></b><span>Kept free for the Embassy</span></span>')
    return f'''<div class="sheet"><p class="hail">To everyone who reads this, or hears it read out: hello.</p>
<div class="two"><section aria-labelledby="we"><h2 id="we">{ini('W','tulip',396,620)}<span class="vh">We promise</span><span aria-hidden="true">e promise</span></h2><p class="sub">Red wax is ours. It goes under everything we owe you.</p><ol class="arts">
{chr(10).join(art(a,f) for a in WE)}
</ol></section><section aria-labelledby="you"><h2 id="you">{ini('Y','marigold',406,620)}<span class="vh">You promise</span><span aria-hidden="true">ou promise</span></h2><p class="sub">Green wax is yours. You probably do most of it already.</p><ol class="arts">
{chr(10).join(art(a,f) for a in YOU)}
</ol></section></div>
<h2 class="mid">In small letters, written large</h2><dl class="small">{small}</dl>
<p class="given">Given on paper, in red wax and green.{' The Embassy’s cord is still empty, because this is a proposal.' if status=='proposal' else ''}</p></div>
<div class="rail" aria-hidden="true"><div class="roll"><i class="cov"></i><i class="cyl"></i></div></div>
<div class="seals" aria-hidden="true">{''.join(o)}</div>'''
def leaves(): return '<ol class="leaves">'+''.join(f'<li><p>{x}</p></li>' for x in LEAVES)+'</ol>'

# ---- the fox asks, the jackal answers ----------------------------------------------------------------------------------------
# id, caption, board, [id, question, answer]. {…} comes from the programme; answers in OPEN take over once its status is no longer 'proposal'
ASK=[('getting-in','One morning, by a letterbox','Getting in',[
  ('who','Who’s allowed in?','Anybody in Classes {lo} to {hi}, from any school, any board and any town. Only {late} starts later, at Class {later}.'),
  ('abroad','My cousin lives in Ghent. Can she come?','Gladly. You don’t have to live in India to take part. School years have other names in Ghent, so if you aren’t sure where she fits in, <a href="mailto:{mail}">ask us</a>.'),
  ('map','I can’t even point to Belgium on a map.','Then you’ve got more to discover than anybody else. Start in the <a href="field-guide">field guide</a>. After that it’s called research.'),
  ('team','Do I have to do this alone? I work better with an accomplice.','Not always. {teams} The rest you make on your own.'),
  ('several','Can I do more than one?','As many as you like. Put them all in one <a href="competitions#/vase">vase</a> and pay once. Just remember that you’ll have to make them all.'),
  ('class','And if my whole class wants to come?','Then your teacher writes one letter for everybody. From {from} students on it costs {off}% less.')]),
 ('paying','Later, over waffles','Paying',[
  ('cost','What does it cost? Be honest.','{fee} a student for each competition. That’s what you see, and that’s what you pay. The certificate is included, and so is the feedback.'),
  ('change','And if I change my mind?','Before you pay, as often as you like. Afterwards, no. We can only give money back in the few cases in the <a href="/refund">refund policy</a>, for example when a competition can’t be held at all.'),
  ('purse','Who carries the purse?','A grown-up. A parent, a guardian or a teacher pays by card, UPI or net banking. Razorpay handles the card details, so we never get to see them.{till}')]),
 ('making-it','That night, somewhere at sea','Making it',[
  ('brother','May my big brother help? A little? With all of it?','He may explain things, ask you questions and sharpen your pencils. The making is yours.'),
  ('machine','I know a very clever machine.','So does everybody else. What an AI writes, draws or composes isn’t your work, however many words you change, so you can’t hand it in. Where a small job is allowed, such as checking your spelling, the competition says so.'),
  ('language','In which language?','English or Hindi, whenever there’s something to write or say. A picture, a dance or a tune needs neither. If you’d like to use another language, ask us before you start.'),
  ('belgian','Does it have to look Belgian?','It has to look like you’ve looked. Take something from there and something from here, put them in one room, and watch what they do to each other.')]),
 ('winning','Some weeks later, under a palm tree','Winning and losing',[
  ('judges','Who decides who wins? I could put in a word.','Please don’t. Whoever marks your work gets a number, and never your name. The marks stand next to every competition before you start, and close scores are read a second time.'),
  ('prizes','What do winners get?','A certificate on paper, as well as the one online. The prizes still have to be agreed with the Embassy. You’ll read what they are before anybody can pay for anything.'),
  ('lose','And if I don’t win?','You get feedback, and a certificate with a number that anyone can check. And you’ve still got the thing you made. Keep it.'),
  ('wrong','I think they got it wrong.','Then write and say exactly what happened. We can’t change a result as a favour. But if something really went wrong, it’s judged again, by the same marks.')]),
 ('embassy','At last, in New Delhi','The Embassy',[
  ('really','Is the Embassy really in on this?','Not yet. This whole website is a proposal, made for the Embassy of Belgium to look at. Nothing has been announced, no date is fixed, and nobody can be charged. If they say yes, you’ll read it here.'),
  ('details','What happens to my name and address?','We keep them to run the competition, and we don’t sell, rent or trade them. There’s no public profile, and nobody from here will ever ask you for a password. The long answer is in the <a href="/privacy">privacy policy</a>.'),
  ('else','I’ve got a question that nobody has ever asked.','Finally. <a href="mailto:{mail}">Write to us</a>. You’ll usually hear back within one working day.')])]
OPEN={'prizes':'A certificate on paper, as well as the one online, and the prizes that are listed with each competition.',
 'really':'Yes. The Curiosity Exchange belongs to Inspire Talent Hub and the Embassy of Belgium in India together. Inspire Talent Hub runs the competitions, and it’s Inspire Talent Hub you write to when something is unclear.'}
NUM='no one two three four five six'.split()
def teams(C):
    """who may work with whom, in words, from the programme"""
    L=lambda c: f'<a href="competitions#{c["id"]}">{E(c["name"])}</a>'
    fixed=[f'{L(c)} is for {NUM[c["size"][0]]}' for c in C if c['size'][0]>1]; big=[f'{L(c)} takes up to {NUM[c["size"][1]]}' for c in C if c['size'][0]==1 and c['size'][1]>2]; pairs=sum(c['size']==[1,2] for c in C)
    return ', '.join(fixed+big[:-1])+' and '+big[-1]+f'. And {NUM[pairs] if pairs<7 else pairs} others can be done as a pair.'
def ask(P,C,status):
    late=[c for c in C if c['lo']>P['classes'][0]]; assert len(late)==1
    f={'fee':rs(P['fee']),'from':P['schoolFrom'],'off':P['schoolOff'],'lo':P['classes'][0],'hi':P['classes'][1],'mail':P['mail'],'later':late[0]['lo'],'late':f'<a href="competitions#{late[0]["id"]}">{E(late[0]["name"])}</a>','teams':teams(C),'till':' For now the till is only painted on: nobody can pay until the dates are agreed.' if status=='proposal' else ''}
    n=0; o=[]
    for i,(I,cap,_,Q) in enumerate(ASK):
        q=[]
        for a,b,c in Q:
            if status!='proposal' and a in OPEN: c=OPEN[a]
            q.append(f'<div class="qa" id="{a}"><h3 class="bal f v{n%3+1}"><i class="tl"></i><i class="tk"></i>{b}</h3><div class="bal j v{(n+1)%3+1}"><i class="tl"></i><i class="tk"></i><p>{c.format(**f)}</p></div></div>'); n+=1
        o.append(f'<section class="sc" id="{I}" aria-labelledby="c-{I}"><h2 class="cap" id="c-{I}"><span>{cap}</span></h2>\n'+'\n'.join(q)+'</section>')
    return '\n'.join(o)
def boards():
    B=''.join(f'<li><a href="#{I}">{b}</a></li>' for I,_,b,_ in ASK); A=''.join(f'<li><a href="#{a}">{b}</a></li>' for *_,Q in ASK for a,b,_ in Q); n=sum(len(x[3]) for x in ASK)
    return f'<nav aria-label="Where to begin"><ol class="boards">{B}</ol></nav>\n<details class="all"><summary>In a hurry? All {n} questions at a glance</summary><ol>{A}</ol></details>'
# the scenery. x in heights of the stage R: near things pass at full speed, far things at half speed (x there = the moment they are in the middle / 2). name, x, height, bottom, class
FAR=[('q-poplar',-4.55,.86,.3,''),('h-guild',-4.2,.86,.3,''),('h-steps',-3.72,.84,.3,'m'),('h-nouveau',-3.24,.74,.3,''),('q-poplar',-2.92,.8,.3,'m'),('h-steps2',-2.52,.88,.3,''),('h-bell',-2.04,.82,.3,''),('h-tower',-1.56,1.27,.3,''),('h-steps',-1.06,.8,.3,''),('h-guild',-.58,.9,.3,''),('h-nouveau',-.1,.76,.3,'m'),('h-steps2',.4,.86,.3,'m'),('h-bell',.88,.84,.3,'m'),('h-guild',1.36,.8,.3,'m'),('q-poplar',1.78,.92,.3,''),('q-poplar',2.02,.8,.3,'m'),('q-poplar',2.26,.88,.3,''),
 ('q-poplar',2.98,.76,.3,'m'),('q-poplar',3.18,.86,.3,''),('q-mill',3.95,.98,.3,'mill'),('ship',8.15,.74,.36,'ship'),
 ('q-palm',10.0,1.02,.3,'pm'),('h-kerala',10.6,.68,.3,''),('q-palm',11.16,.94,.3,'pm m'),('h-haveli',12.4,.86,.3,''),('t-qutub',12.95,1.08,.3,''),('h-gate',13.42,.82,.3,''),('t-arch',14.06,.8,.3,''),('h-winds',14.72,.92,.3,''),('h-kolkata',15.26,.86,.3,''),('q-palm',15.7,.98,.3,'pm'),('h-haveli',16.15,.88,.3,'m'),('h-kerala',16.75,.62,.3,'m'),('t-qutub',17.25,1.0,.3,''),('h-winds',17.7,.9,.3,'m'),('q-palm',18.15,.96,.3,'pm m'),('h-gate',18.6,.8,.3,'')]
NEAR=[('q-land1',6.7,.84,-.13,''),('q-land2',22.0,.775,-.055,''),('t-bicycle',-.05,.46,.27,''),('t-letterbox-2x',2.1,.95,.27,''),('q-cafe',5.95,.7,.27,''),('t-umbrella',9.0,.62,.36,''),('q-palm',20.5,1.42,.27,'pm'),('q-palm',23.7,1.26,.27,'pm m'),('t-pot',21.7,.5,.27,''),('el-f',22.85,.68,.22,''),('t-letterbox-2x',28.15,.95,.27,'')]
def road(size):
    """size: name -> (width, height) of a cut-out"""
    def im(n,x,h,y,c): w,H=size(n); return f'<img{" class="+chr(34)+c+chr(34) if c else ""} src="art/cut/{n}.webp" alt="" width="{w}" height="{H}" loading="lazy" decoding="async" style="--x:{x};--h:{h};--y:{y}">'
    far=''.join(im(*a)+('<img class="sails" src="art/cut/q-sails.webp" alt="" width="426" height="426" loading="lazy" style="--x:%s;--h:.8;--y:.72">'%a[1] if a[4]=='mill' else '') for a in FAR); near=''.join(im(*a) for a in NEAR)
    A=lambda c,s,r: f'<div class="who {c}"><img class="s" src="art/cut/{s}.webp" alt="" width="{size(s)[0]}" height="{size(s)[1]}"><img class="r" src="art/cut/{r}.webp" alt="" width="{size(r)[0]}" height="{size(r)[1]}"></div>'
    return f'''<div class="sky" aria-hidden="true"><img src="art/cut/q-moon.webp" alt="" width="294" height="322" loading="lazy"></div>
<div class="road" aria-hidden="true"><div class="far">{far}</div><div class="near"><i class="gr" style="--a:-5;--w:8.8"></i><i class="gr slab" style="--a:25;--w:10"></i><i class="sea bk"></i>{near}</div>
<div class="boat"><img src="art/cut/q-boatb-2x.webp" alt="" width="900" height="445" loading="lazy"></div>{A('fox','fable0','fable2')}{A('jackal','fable3','fable4')}<div class="boat fr"><img src="art/cut/q-boat-2x.webp" alt="" width="900" height="445" loading="lazy"><img class="oar" src="art/cut/quill.webp" alt="" width="115" height="505" loading="lazy"></div><div class="near fr"><i class="sea"></i></div></div>'''
