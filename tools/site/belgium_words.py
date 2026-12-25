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
