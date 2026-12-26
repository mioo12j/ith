"""The field guide of the Curiosity Exchange: eleven paper houses, what is in their rooms, and what is said about it.
belgium.py calls rooms() and strip() for the page belgium/field-guide.html. Sources for every line are in docs/BELGIUM.md.

A house: width and height of its front (art/cut/h-*.webp), three rooms (x0, y0, x1, y1) drawn in art/cut/i-*.webp, a ledge for
the bird, the point on the roof where the thread is tied. A thing in a room: picture, its size, height in rooms, shift in rooms, how it moves."""
import html
E=html.escape
G={ # name: (width, height, rooms, ledge, roof)
 'tower':(363,1075,((114,532,249,690),(104,706,259,866),(18,882,345,1060)),(322,792),(181,20)),
 'steps':(382,697,((78,166,303,330),(17,340,365,506),(17,516,365,684)),(360,240),(190,14)),
 'guild':(403,813,((20,268,383,440),(20,450,383,622),(20,632,383,802)),(376,246),(201,16)),
 'bell':(330,739,((36,206,294,376),(17,386,313,554),(17,564,313,728)),(302,206),(164,14)),
 'nouveau':(393,655,((17,122,376,296),(17,306,376,472),(17,482,376,644)),(338,82),(196,42)),
 'steps2':(424,771,((80,220,344,394),(17,404,407,580),(17,590,407,760)),(404,268),(212,14)),
 'gate':(477,855,((24,312,453,484),(18,494,459,662),(18,672,459,844)),(340,268),(238,244)),
 'winds':(487,865,((66,318,420,488),(18,498,469,670),(18,680,469,854)),(402,302),(243,16)),
 'kerala':(571,603,((176,92,395,214),(112,228,459,392),(74,408,497,560)),(456,262),(285,14)),
 'haveli':(445,792,((17,150,428,352),(17,362,428,566),(17,576,428,780)),(372,128),(222,18)),
 'kolkata':(466,750,((18,124,448,322),(18,332,448,532),(18,542,448,738)),(392,98),(232,34)),
}
def t(n,w,h,k=1.0,dx=0,life='sway'): return (n,w,h,k,dx,life)
SAY='<table class="say"><thead><tr><td></td><th scope="col">Dutch</th><th scope="col">French</th><th scope="col">German</th><th scope="col">Hindi</th></tr></thead><tbody>'+''.join('<tr><th scope="row">%s</th><td lang="nl">%s</td><td lang="fr">%s</td><td lang="de">%s</td><td lang="hi">%s</td></tr>'%r for r in (('thank you','dank je','merci','danke','धन्यवाद'),('friend','vriend','ami','Freund','दोस्त'),('delicious','lekker','délicieux','lecker','स्वादिष्ट')))+'</tbody></table>'
STREET=[
 ('tower','who-decides','Who decides?','Two democracies: one you can cross by train before lunch, the other so large that its general election takes weeks.',
  [('Three badges for one country','A lion for Flanders, a rooster for Wallonia, an iris for Brussels. Three regions look after land and work, three communities after language and schools, and one federal government holds the puzzle together.',[t('lion',899,640,.44,-.46),t('rooster',604,640,.42,.47),t('iris-b',508,640,.62,.02)]),
   ('You have to turn up','Belgians have had to come to national elections since 1893. You may hand in an empty paper. But you do have to come and hand it in.',[t('t-ballot',312,384,1)]),
   ('The ballot box comes to you','Deep in the Gir forest in Gujarat, one man looks after a temple. At every general election a team drives in, past the lions, and sets up a polling station for him alone.',[t('t-tent',420,307,1.02)])],
  ['the-town-with-three-languages']),
 ('steps','words','How do you say it?','Belgium has three official languages. India’s constitution lists twenty-two. Nobody speaks them all, so everybody learns to listen.',
  [('Enough to make a friend',SAY,[t('t-bubbles-2x',420,365,1.08)]),
   ('Goesting','A Flemish word, voted the loveliest in the Dutch language in 2004. It’s an appetite: for soup, for work, for life. Hindi gets close with <i lang="hi">मन करना</i>, when your heart is in the mood.',[t('t-spoon',391,316,1.02)]),
   ('Drache','Belgian French for a downpour. The <i lang="fr">drache nationale</i> is said to fall every year on 21 July, right on the national parade. The records say it hardly ever does.',[t('t-umbrella',397,404,1.05,0,'hop')])],
  ['a-word-for-belgium']),
 ('guild','table','Sit down, eat something','The potato, the chilli and cocoa all came from the Americas. Now try to imagine Belgian or Indian cooking without them.',
  [('The paper cone','Belgian frites are fried twice and handed over in a paper cone. In an Indian park the same cone holds <i lang="hi-Latn">chana jor garam</i>, flat and fiery chickpeas. Nobody ever agreed on this.',[t('t-frites',318,420,1.06)]),
   ('Dip it','Speculoos is a thin biscuit that tastes of cinnamon and caramel, once baked for Saint Nicholas. Nobody invented it for dipping in chai. Somebody should have.',[t('t-chai',382,373,1)]),
   ('Two waffles','The one from Brussels is light and square-cornered. The one from Liège is small and heavy, full of sugar that melts on the iron. Don’t ask which is the real Belgian waffle.',[t('t-waffle',399,305,.96)])],
  ['the-recipe-exchange','the-next-praline']),
 ('bell','thread','Open the wardrobe','You may well be wearing both countries already. Names of towns travel best when they’re sewn into something.',
  [('Two words on a label','Calico is a cotton cloth that takes its name from Calicut, in Kerala. Duffel is a thick wool from Duffel, near Antwerp. The coat and the bag came later.',[t('t-duffel',356,420,1.04)]),
   ('Like plaiting rain','Bobbin lace is made on a pillow, with dozens of wooden bobbins and a pin for every turn. Bruges is famous for it. To watch it is to see somebody plait the rain.',[t('t-pillow',420,363,1)]),
   ('Old saris, new stories','In Bengal worn-out saris are laid on top of each other and stitched into a kantha. The thread is pulled out of the old saris too. Then come the pictures, all of them in running stitch.',[t('t-kantha',370,333,1)])],
  ['a-gift-of-thread','a-thousand-flowers']),
 ('nouveau','comics','The ninth art lives here','In Brussels comics have a museum of their own, in a department store by the great Victor Horta. Belgians call them the ninth art, and mean it.',
  [('Tintin was in Delhi','Only for a few hours, between two aeroplanes, in <i>Tintin in Tibet</i>. He still found time for the Qutub Minar and the Red Fort, which is more than most visitors manage.',[t('t-qutub',197,420,1.1)]),
   ('It began with a quiz','In a quiz in 1967 Indian children knew their Greek gods, but not the name of Rama’s mother. Anant Pai was listening, and started a comic, Amar Chitra Katha. (She’s called Kausalya.)',[t('t-albums',366,294,.96)]),
   ('One clear line','Hergé drew everything, a nose or a mountain, with the same clear, even line. It has a name now, <i lang="fr">ligne claire</i>. Try it with one pen and no shading: it’s much harder than it looks.',[t('t-strip',328,420,1.05)])],
  ['one-page-two-worlds']),
 ('steps2','numbers','Nought, comma, five','To write a half as 0,5 you need something from India and something from Bruges. The comma is how Belgians still do it.',
  [('The nought','In 628 the mathematician Brahmagupta wrote down how to add, subtract and multiply with nothing at all. From then on nothing was a number like the others, only rounder.',[t('t-half',420,265,.8)]),
   ('The tenth','Simon Stevin of Bruges didn’t invent decimals. But his little book of 1585 explained them so plainly that Europe caught on. The wreath is his as well: it proves that nothing rolls for ever for free.',[t('t-wreath',415,310,1)]),
   ('Two good years','In 1927 Georges Lemaître of Leuven found that the universe must be growing. In 1928 C. V. Raman, in Kolkata, saw light change colour in a liquid. India celebrates it every 28 February.',[t('t-flask',420,328,.98)])],
  ['day-one']),
 ('gate','journeys','Who went where','People, stones and stories have gone back and forth for a very long time. Not every journey was a happy one.',
  [('Diamonds, both ways','For centuries Europe’s diamonds came from India, and Bruges and Antwerp learned to cut them. Today most are cut in Surat, in Gujarat, and some four hundred Indian families trade them in Antwerp.',[t('t-diamond',406,339,1)]),
   ('Two small posts','From 1722 ships from Ostend traded at Banquibazar in Bengal and at Covelong, south of Chennai. Britain and the Dutch wanted the company gone, and in 1731 it was.',[t('ship',900,731,1.14,0,'rock')]),
   ('The gate at Ypres','Indian soldiers fought in Flanders in 1914. More than four hundred of their names are on the Menin Gate. Every evening at eight the traffic stops there and buglers play the Last Post.',[t('t-poppy',247,420,.98,-.12),t('f-marigold',406,620,.96,.12)])],
  []),
 ('winds','building','Letting the air in','The Palace of the Winds in Jaipur has 953 small windows, so that the women of the court could watch the street unseen, and the breeze could find them.',
  [('One entry, two addresses','In 2016 seventeen buildings by Le Corbusier went on the World Heritage List as one. One is a painter’s house in Antwerp. Another is the Capitol of Chandigarh.',[t('t-letterbox-2x',269,420,1.05)]),
   ('Iron that grows','In 1893 Victor Horta let iron curl through a house in Brussels like a plant looking for light, and gave it a glass roof to find some. It’s often called the first Art Nouveau house.',[t('t-iron',297,420,1.05)]),
   ('A painter builds an embassy','Satish Gujral was a painter and sculptor, without a degree in architecture, when Belgium asked him for an embassy in New Delhi. He gave it one of brick, round a garden.',[t('t-arch',420,334,1)])],
  ['a-window-for-two']),
 ('kerala','feasts','Feast days','If you want to get to know a country, go when it’s throwing things.',
  [('Don’t throw it back','On Shrove Tuesday the Gilles of Binche put on hats of ostrich feathers and throw oranges into the crowd. To catch one is lucky. To throw it back is an insult.',[t('t-gille',396,420,1.12)]),
   ('A horse with four brothers','Once in ten years Dendermonde takes its horse Bayard for a walk. He’s almost five metres tall and weighs about a ton, and the four boys on his back have to be real brothers.',[t('bayard',820,577,1.06,0,'hop')]),
   ('Ten heads, one evening','At Dussehra giants of paper and bamboo stand in fields all over northern India. Then somebody shoots a burning arrow, and Ravana goes up in fireworks, all ten heads of him.',[t('t-ravana',420,326,1.12)])],
  ['the-leap']),
 ('haveli','painting','Paint the whole house','In Shekhawati, in Rajasthan, merchants had their houses painted from doorstep to roof. In Flanders they put the whole world on one small panel of oak.',
  [('It wasn’t Van Eyck','Everybody says that Jan van Eyck invented oil paint. An Antwerp print of about 1591 even shows him at it. He didn’t. He only did things with it that nobody had seen before.',[t('t-palette',395,359,.96)]),
   ('Polished with a stone','An Indian miniature is laid on its face and rubbed from behind with a smooth agate, until the colours sit tight and glow. Then it’s turned over, and the painter goes on.',[t('t-agate',408,357,.94)]),
   ('A boat that flies','The painters of Shekhawati loved the newest things: trains, motor cars, flying machines. Beside one aeroplane somebody wrote, to be on the safe side, that it was a boat that flies.',[t('t-airboat',420,279,.94,0,'fly')])],
  ['impossible-bouquet','no-bigger-than-your-hand']),
 ('kolkata','stage','Strings and stages','Come in, and bring something that makes a noise.',
  [('Two Nobel prizes','Maurice Maeterlinck of Ghent, who sent two children after a blue bird, won the one for literature in 1911, and Rabindranath Tagore of Kolkata in 1913. In one of his plays a boy waits for a letter from the king.',[t('t-poets-2x',420,331,1)]),
   ('Sax and sitar','Adolphe Sax of Dinant called his horn after himself, which is one way to be remembered. The sitar keeps a secret: under the strings you play are others that nobody plucks, and they hum along.',[t('t-sax',254,420,1.04,-.2),t('t-sitar',420,173,.5,.2)]),
   ('Two wooden actors','Woltje, a small man on a rod, has a part in every play at the Toone theatre in Brussels. His cousins in Rajasthan have no legs, only a long skirt and one string. They’re the better dancers.',[t('t-woltje',187,420,1.02,-.16),t('t-kathputli',244,420,1.02,.15,'swing')])],
  ['sax-sitar-you']),
]
def thing(o,H,W,R):
    n,w,h,k,dx,life=o; x0,y0,x1,y1=R; rh=y1-y0; rw=x1-x0; a=w/h; hh=min(k*rh,1.16*rw/a); foot=y1-rh*.045
    return '<img class="l-%s" src="art/cut/%s.webp" alt="" width="%d" height="%d" loading="lazy" decoding="async" style="left:%.1f%%;bottom:%.2f%%;height:%.2f%%">'%(life,n,w,h,((x0+x1)/2+dx*rw)/W*100,(H-foot)/H*100,hh/H*100)
# the houses that hang before a dark cloth (the dyes are in belgium/css/street.css): cream words there
DARK={'who-decides','table','numbers','feasts','painting','stage'}
def rooms(names):
    """names: id of a competition -> its name"""
    o=[]
    for h,I,title,lead,notes,good in STREET:
        W,H,R,pe,ro=G[h]; obs=''.join('<span class="ob" style="--i:%d">%s</span>'%(i,''.join(thing(x,H,W,R[i]) for x in n[2])) for i,n in enumerate(notes))
        nt=''.join('<div class="nt"><h3>%s</h3>%s</div>'%(a,b if b.startswith('<table') else f'<p>{b}</p>') for a,b,_ in notes)
        gf='<p class="gf">Good for %s</p>'%' and '.join(f'<a href="competitions#{g}">{E(names[g])}</a>' for g in good) if good else ''
        o.append(f'''<li class="hs wv hem{" dkc"*(I in DARK)}" id="{I}" data-r="{R[0][1]},{R[2][3]}" data-p="{pe[0]},{pe[1]}" data-t="{ro[0]},{ro[1]}" style="--W:{W};--H:{H}"><div class="ho" aria-hidden="true"><div class="pp"><div class="in"><img class="wa" src="art/cut/i-{h}.webp" alt="" width="{round(W*1.45)}" height="{round(H*1.45)}" loading="lazy" decoding="async">{obs}</div><div class="fc"><img src="art/cut/h-{h}.webp" alt="" width="{W}" height="{H}" decoding="async"><span class="bk"><i style="-webkit-mask-image:url(art/cut/h-{h}.webp);mask-image:url(art/cut/h-{h}.webp)"></i><img src="art/cut/h-{h}.webp" alt="" width="{W}" height="{H}" decoding="async"></span></div></div></div>
<div class="sh"><div class="hd"><h2>{E(title)}</h2><p class="ld">{lead}</p>{gf}</div>{nt}</div></li>''')
    return '<ol class="row">\n'+'\n'.join(o)+'\n</ol>'
def strip():
    """the same street, as small as a map"""
    return '<nav class="map" aria-label="The houses"><ol>'+''.join('<li><a href="#%s" style="--W:%d;--H:%d"><img src="art/cut/h-%s.webp" alt="" width="%d" height="%d"><span>%s</span></a></li>'%(I,G[h][0],G[h][1],h,G[h][0],G[h][1],E(title)) for h,I,title,*_ in STREET)+'</ol></nav>'
