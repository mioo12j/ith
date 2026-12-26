"""The credits of the Belgian edition: a ledger, and on it the old pages with a hole where something was cut out.

Used by tools/site/belgium.py, which writes the result into belgium/credits.html. The holes and where each piece
fits come from tools/site/belgium_home.json; the texts and where each sheet lies are here.

A sheet: (id, title, what we say about it, link to its library, [(where you met it, link)...],
          desktop (x, y, width in % of the pile, turn), phone (x, y, width, turn), order on the pile)"""
import html, json, os
E = html.escape
HERE = os.path.dirname(os.path.abspath(__file__))
HOME = json.load(open(os.path.join(HERE, 'belgium_home.json'), encoding='utf-8'))
BHL = 'https://www.biodiversitylibrary.org/item/'
MET = 'https://www.metmuseum.org/art/collection/search/'
CH = 'https://collection.cooperhewitt.org/view/objects/asitem/id/'
JON, COL, RED, ROX, WAL, FS2, FS21, DRE = BHL + '263420', BHL + '274039', BHL + '45693', BHL + '9711', BHL + '9714', BHL + '54438', BHL + '88788', BHL + '250195'
CR1, CR2 = BHL + '188549', BHL + '250299'
def a(u, t): return f'<a href="{E(u)}" rel="noopener">{E(t)}</a>'
# old Indian cloths: name -> what we call it, its page at the museum
CLOTH = {
 'tree': ('the tree of life', CH + '144276'), 'rose': ('roses', CH + '151792'), 'europe': ('visitors from Europe', CH + '108899'), 'study': ('poppies from Jaipur', CH + '132065'),
 'jaipur': ('red flowers, also Jaipur', CH + '132056'), 'mirror': ('the one with the mirrors', CH + '81501'), 'sari': ('an orange sari from Maharashtra', CH + '294952'), 'shawl': ('a shawl from Kashmir', CH + '223632'),
 'punjab': ('embroidery from Punjab', CH + '56937'), 'coast': ('flowers from the Coromandel Coast', CH + '105300'), 'colcha': ('a coverlet from Bengal', CH + '96839'), 'block': ('the block, from Rajasthan', CH + '116244'),
 'patola': ('an elephant in silk, from Gujarat', MET + '77871'), 'japan': ('blue with cherries, made for Japan', MET + '74424'), 'tent': ('the tent, from Burhanpur', MET + '455064'), 'rumal': ('somebody sitting in a garden, from Golconda', MET + '448213'),
 'bedcover': ('a bedcover from Gujarat, with a deer', MET + '229248'), 'cows': ('cows in silver and gold, from the Deccan', MET + '65576')}
def c(k): return f'<a href="{E(CLOTH[k][1])}" rel="noopener" data-c="{k}">{E(CLOTH[k][0])}</a>'


OPEN = ('Everything goes back', 'The lion, the fox, the ship with the bells: we didn’t make them up. They live in old books and prints, and we went in with a pair of scissors. Here is every page we took something from, who made it, and who looks after it today.', 'Scroll, and they go home, one by one. Touch a sheet, and it comes closer.')

LEDGER = [
 dict(id='animals', h='A book that believes in unicorns',
  p=['Jan Jonston was a doctor who collected everything that had ever been written about animals. Lions and horses are in his book, and so are unicorns, all with the same straight face. Our Bayard is a Hungarian horse in here. Chetak is simply called Horse.'],
  rows=[('Made by', 'Jan Jonston, <cite lang="nl">Naeukeurige beschryving van de natuur der vier-voetige dieren</cite>, Amsterdam, 1660. The engravings go back to the workshop of Matthäus Merian.'), ('Kept by', a(JON, 'Getty Research Institute')), ('We took', 'a lion, a unicorn, a peacock, a rooster and two horses')],
  size=(.89, .40), sheets=[
   ('lion', 'Leo, the lion', 'Two on one page. One of them is going somewhere, the other has already arrived. We took the one who’s going. He stands for Flanders, and whenever a fox is on trial he plays the king.', JON, [('Four inks, two animals', './'), ('Three pictures on hinges', 'history#panels'), ('The fox who was very, very sorry', 'stories#fox')], (0, 0, 36, -3), (-2, 0, 53, -3), 1),
   ('unicorn', 'Monoceros', 'Three animals with one horn each, all neatly labelled. The one at the top was already running.', JON, [('The guest who could leave', 'history#unicorn'), ('Nobody had seen one, everybody knew him', 'stories#unicorn')], (33, 3, 35, 2), (48, 3, 53, 2), 2),
   ('peacock', 'Pavo, the peacock', 'His great wheel is still here. We only borrowed the bird, and copied the wheel feather by feather so that ours could open.', JON, [('Four inks, two animals', './'), ('Three pictures on hinges', 'history#panels'), ('A picture with doors', 'stories#doors')], (66, 0, 34, -1.5), (3, 33, 51, 1.5), 3),
   ('rooster', 'Gallus, the rooster', 'Eight birds on one page, and ours was the one at the bottom left. He stands for Wallonia. In the old story he’s the one with a complaint about the fox.', JON, [('Three minutes, your own voice', './#speaking'), ('The ninth art', 'history#strip'), ('The fox who was very, very sorry', 'stories#fox')], (3, 49, 33, 2.5), (49, 36, 51, -2), 4),
   ('bayard', 'A Hungarian horse', 'Equus Pannonicus, says the page. He had no idea that one day he would carry four brothers and jump the Meuse.', JON, [('Bayard', 'history#leaps'), ('The red one and the blue one', 'stories#horses')], (34, 51, 33, -2), (-1, 66, 51, -2), 5),
   ('chetak', 'Horse', 'That’s all it says: Equus, Pferd. We gave him a name, and the blue from the songs of Rajasthan.', JON, [('Chetak', 'history#leaps'), ('The red one and the blue one', 'stories#horses')], (67, 48, 33, 3), (49, 69, 51, 2.5), 6)]),
 dict(id='florilegium', h='Nothing but flowers',
  p=['Adriaen Collaert of Antwerp engraved a whole book without a single story in it. We took the vase for your flowers to stand in, and nine more plants besides.', 'The fourth page has been empty for more than four hundred years. We liked it so much that it’s now the paper under every page of this website.'],
  rows=[('Made by', 'Adriaen Collaert, <cite lang="la">Florilegium</cite>, published by Philips Galle, Antwerp, around 1590'), ('Kept by', a(COL, 'New York Botanical Garden, the LuEsther T. Mertz Library')), ('We took', 'a vase, two marigolds, a carnation, violets, narcissi, daisies, cornflowers, two irises and an empty page')],
  size=(.80, .345), sheets=[
   ('vase', 'Plate 3, the vase', 'It’s the first thing you see on this website, and it’s where your flowers stand when you choose a competition.', COL, [('Your vase', 'competitions#/vase'), ('He was called happiness', 'history#blue-bird')], (0, 0, 53, -2), (0, 0, 78, -2), 1),
   ('folio', 'Plate 21', 'Marigolds, a carnation, violets, narcissi. The ones we left behind are just as good.', COL, [('The Recipe Exchange', 'competitions#the-recipe-exchange'), ('No Bigger Than Your Hand', 'competitions#no-bigger-than-your-hand')], (53, 4, 47, 2.5), (38, 30, 63, 2), 2),
   ('daisies', 'Plate 24', 'Cornflowers and daisies. We took the two in the middle.', COL, [('A Thousand Flowers', 'competitions#a-thousand-flowers'), ('Day One', 'competitions#day-one')], (3, 54, 38, 2), (-2, 50, 58, -1.5), 3),
   ('irises', 'Plate 18', 'Two irises for Brussels, which was built on a marsh full of them.', COL, [('Three pictures on hinges', 'history#panels'), ('The Town with Three Languages', 'competitions#the-town-with-three-languages')], (38, 57, 35, -3), (46, 62, 53, 2.5), 4),
   ('empty', 'Page four', 'There’s nothing on it except time. You’re looking at it now: it’s the paper under everything here.', COL, [], (70, 59, 31, 4), (5, 79, 42, -4), 5)]),
 dict(id='ship', h='Bells against whales',
  p=['There’s a verse in Latin under the picture. The anxious sailor who crosses the Erythraean Sea, it says, hangs ringing bells high up on the bow and the stern, and the noise keeps whales and sea monsters away from his ship. The Erythraean Sea was the way to India. Nobody had asked the whales.'],
  rows=[('Made by', 'Jan van der Straet of Bruges, who signed as Stradanus. Printed in Antwerp by Joan Galle.'), ('Kept by', a(CH + '69474', 'Cooper Hewitt, Smithsonian Design Museum, New York')), ('We took', 'a ship and three monsters')],
  size=(1.22, 1.22), sheets=[
   ('ship', 'Three ships surrounded by monsters', '“Nauita Erythraeum pauidus qui nauigat aequor, in prorae et puppis summo resonantia pendet tintinnabula: eo sonitu praegrandia cete, balenas, et monstra marina à nauibus arcet.” On our ship the bells are still ringing.', CH + '69474', [('The book goes to sea', 'history#voyage'), ('A garden goes to sea', 'stories#flowers')], (0, 3, 100, 1.2), (-1, 2, 102, 1), 1)]),
 dict(id='elephants', h='The hole was here before us',
  p=['This print is about a hole. When one of the herd has fallen into a pit, says the verse, the others hurry to help, and throw in rocks, and branches, and clods of earth, until there’s something to stand on.', 'We cut out all seven, and built <a href="collaboration">a whole page</a> from them.'],
  rows=[('Made by', 'Stradanus, engraved by Jan Collaert the Younger, published by Philips Galle, Antwerp, in the 1590s: plate 1 of <cite lang="la">Venationes ferarum, avium, piscium</cite>'), ('Kept by', a(CH + '106155', 'Cooper Hewitt, Smithsonian Design Museum, New York')), ('We took', 'seven elephants')],
  size=(1.17, 1.17), sheets=[
   ('elephants', 'Elephants help each other out of a trap', '“Hunc servant morem Naturae instinctu elephantes: in foveam incautus cecidit si forte gregalis, auxilium accelerant alii conferre, et in antrum moles, ac ramos, terraeque immittere glebas.”', CH + '106155', [('Some things take a herd', 'collaboration')], (0, 3, 100, -1.2), (-1, 2, 102, -1), 1)]),
 dict(id='talkers', h='Two talkers',
  p=['Allart van Everdingen etched the whole story of Reynaert, one small plate after another, and clearly had a soft spot for the fox. The jackals come from Gujarat: Kalila is telling Dimna off. Their stories had left India about a thousand years before, and here they are, home again, in Arabic.'],
  rows=[('Made by', 'Allart van Everdingen, between 1650 and 1675. The jackals by a painter whose name we don’t know, probably in Gujarat, between 1525 and 1550.'), ('Kept by', 'The Metropolitan Museum of Art, New York: ' + ', '.join((a(MET + '429566', 'the bear'), a(MET + '429573', 'the badger'), a(MET + '430483', 'the dogs'), a(MET + '453096', 'the jackals')))), ('We took', 'one fox, three times, and two jackals')],
  size=(.86, .375), sheets=[
   ('fox', 'The fox and the bear', 'The bear is holding his head. He had come to fetch the fox, and there was some talk of honey.', MET + '429566', [('Reynaert', 'history#strip'), ('The fox who was very, very sorry', 'stories#fox')], (0, 0, 57, -2), (-2, 0, 88, -2), 3),
   ('fox2', 'The fox and the badger', 'Grimbert the badger is family, and the only one at court who puts in a good word for him.', MET + '429573', [('Reynaert', 'history#strip')], (44, 20, 57, 2.5), (14, 23, 88, 2), 2),
   ('fox3', 'The fox and the dogs', 'For once he isn’t saying anything.', MET + '430483', [('Reynaert', 'history#strip')], (-1, 46, 55, 1), (-1, 47, 86, -1.5), 4),
   ('jackals', 'Kalila tells Dimna off', 'Two jackals under a palm tree. One has made trouble at the lion’s court, the other saw it coming.', MET + '453096', [('Two cousins', 'history#strip'), ('The Fox and the Jackal', 'competitions#the-fox-and-the-jackal')], (53, 57, 41, -2), (38, 70, 58, 3), 5)]),
 dict(id='flowers', h='Seven flowers, four books',
  p=['Redouté, the Raphael of flowers, was born in the Ardennes. Louis van Houtte sent out his plants and his magazine from Ghent. The palash and the silk cotton flower were painted in India, by Indian artists, for books that came out in London.', 'One of them could sign: Vishnupersaud. There’s no name under the palash. There should be.'],
  rows=[('Made by', 'Pierre-Joseph Redouté, <cite lang="fr">Choix des plus belles fleurs</cite>, Paris, 1827 to 1833. William Roxburgh, <cite>Plants of the Coast of Coromandel</cite>, London, 1795. Nathaniel Wallich, <cite lang="la">Plantae Asiaticae Rariores</cite>, London, 1830. Louis van Houtte, <cite lang="fr">Flore des serres et des jardins de l’Europe</cite>, Ghent, 1846 and 1875.'), ('Kept by', 'Missouri Botanical Garden, the Peter H. Raven Library: ' + ', '.join((a(RED, 'Redouté'), a(ROX, 'Roxburgh'), a(WAL, 'Wallich'), a(FS2, 'Van Houtte, 1846'), a(FS21, 'and 1875')))), ('We took', 'a dahlia, a peony, a crown imperial, a palash, a silk cotton flower, a camellia and three tulips')],
  size=(.70, .325), sheets=[
   ('dahlia', 'Dahlia double', 'By Redouté. Dahlias come from Mexico, and these days most of the flower carpet in Brussels is made of them.', RED, [('He was already here', 'history#blue-bird'), ('One Page, Two Worlds', 'competitions#one-page-two-worlds')], (0, 0, 37, -3), (-2, 0, 54, -3), 1),
   ('peony', 'Pivoine officinale', 'By Redouté, who taught queens how to draw a flower.', RED, [('The Leap', 'competitions#the-leap')], (32, 2, 37, 1.5), (47, 2, 54, 2), 2),
   ('crown', 'Fritillaire impériale', 'By Redouté. It smells of fox, gardeners say. So we gave it to the fox.', RED, [('The Fox and the Jackal', 'competitions#the-fox-and-the-jackal')], (66, 0, 35, -2), (1, 22, 53, 1.5), 3),
   ('palash', 'Butea frondosa', 'The palash, the flame of the forest. Whoever drew it for Roxburgh left nothing out: the leaves, the buds, the pod, even the seed.', ROX, [('Palash', 'history#blue-bird'), ('A Window for Two', 'competitions#a-window-for-two')], (4, 31, 42, 2), (45, 24, 57, -2), 4),
   ('bombax', 'Bombax insigne', 'A silk cotton tree, drawn by Vishnupersaud, who worked for the botanic garden in Calcutta. His name is at the bottom left, in very small letters.', WAL, [('Sax, Sitar, You', 'competitions#sax-sitar-you')], (48, 32, 43, -2.5), (-2, 45, 57, -2), 5),
   ('camellia', 'Low’s Alexina', 'A camellia from the magazine that Louis van Houtte sent out from his nursery in Ghent.', FS2, [('A Gift of Thread', 'competitions#a-gift-of-thread')], (12, 68, 31, -1.5), (50, 49, 51, 2.5), 6),
   ('tulip', 'Tulipes perroquets', 'Parrot tulips, from the same magazine nearly thirty years later. They looked as if somebody had been at them with scissors long before us.', FS21, [('The Impossible Bouquet', 'competitions#impossible-bouquet')], (49, 67, 32, 2), (20, 72, 53, -1.5), 7)]),
 dict(id='cranes', h='Two cousins at one lake',
  p=['Grey cranes fly over Belgium in spring and in autumn, by the thousand. Others of the same kind spend the winter in Gujarat, where the big ones with the red hoods live all year. So these two may well have met before we put them side by side.', 'In both books their feathers are grey. We dipped them in the indigo.'],
  rows=[('Made by', 'Charles-Frédéric Dubois, <cite lang="fr">Planches coloriées des oiseaux de la Belgique et de leurs œufs</cite>, Brussels, 1854 to 1860. Frans Ernst Blaauw, <cite>A Monograph of the Cranes</cite>, Leiden, 1897.'), ('Kept by', a(CR1, 'Field Museum of Natural History, Chicago') + ', and ' + a(CR2, 'Smithsonian Libraries, Washington')), ('We took', 'two cranes, and a history quiz to go with them')],
  size=(1.12, .82), sheets=[
   ('crane', 'Grue cendrée', 'Plate 197 of a book on the birds of Belgium and their eggs. He’s the Belgian cousin, and he’s been reading up on India.', CR1, [('The history quiz', './#quiz')], (0, 0, 49, -2), (-2, 0, 60, -2.5), 1),
   ('sarus', 'The Sarus Crane', 'No bird that flies is taller. He came out of a book with nothing but cranes in it, and now he’s the one who asks the questions.', CR2, [('The history quiz', './#quiz')], (47, 12, 53, 2.5), (43, 25, 59, 2), 2)]),
 dict(id='instruments', h='Handle with care',
  p=['These two were never drawn. They’re photographs of the real things. The saxophone comes from the workshop of Adolphe Sax himself. The sitar is from Deolia, in Rajasthan, and it’s older than Belgium.'],
  rows=[('Made by', 'Adolphe Sax, Paris, around 1855. The sitar by a maker whose name is lost, Deolia, Partabgarh, 18th century.'), ('Kept by', 'The Metropolitan Museum of Art, New York: ' + ', '.join((a(MET + '503909', 'the saxophone'), a(MET + '503453', 'the sitar')))), ('We took', 'one of each, very carefully')],
  size=(1.14, .68), sheets=[
   ('sax', 'Alto saxophone in E flat', 'Built in Paris by the man who invented it, was born in Dinant, and gave it his own name.', MET + '503909', [('A song, an instrument, a whole band', './#music'), ('Sax and sitar', 'field-guide#stage'), ('Sax, Sitar, You', 'competitions#sax-sitar-you')], (2, 0, 44, -2), (3, 0, 62, -2.5), 1),
   ('sitar', 'Sitar from Deolia', 'Two gourds, one long neck, and more than two hundred years of evenings.', MET + '503453', [('A song, an instrument, a whole band', './#music'), ('Sax and sitar', 'field-guide#stage'), ('Sax, Sitar, You', 'competitions#sax-sitar-you')], (39, 51, 62, 2.5), (5, 62, 95, 2), 2)]),
 dict(id='samples', h='Here we left the scissors at home',
  p=['Nobody cuts up lace. From these five we only copied a pattern or a colour: the two rounds that the red thread sews together, the lining of the envelope, the border in gold, and the stamp nobody can read.'],
  rows=[('Lace', 'A border from Belgium. ' + a(CH + '116028', 'Cooper Hewitt, New York')), ('Chikan', 'A valance from India, 19th century. ' + a(MET + '69963', 'The Met, New York')), ('Marbling', 'An album page from India, 17th or 18th century. ' + a('https://asia.si.edu/object/F1907.623/', 'National Museum of Asian Art, Washington')), ('Gold', 'A leaf from the album of Shah Jahan, with a painting by Aqa Riza. ' + a(MET + '451266', 'The Met, New York')), ('Clay', 'A seal from the Indus, more than four thousand years old, and what it leaves behind. ' + a(MET + '324062', 'The Met, New York'))],
  size=(1.14, .84), extra='samples', sheets=[]),
 dict(id='cloths', h='Old cloth, still bright',
  p=['Some of these were slept under, some were worn, and one was the inside of a tent. Seventeen cloths and a block for printing them, all from India, made between about 1600 and 1900.', 'We only ever cut up photographs. And we turned the colours up, to where we think they were on the day the cloth was new. That part is a guess.'],
  rows=[('Made by', 'Dyers, weavers, printers, carvers and embroiderers. Their names aren’t on the labels.'),
   ('Kept by', 'Cooper Hewitt, New York: ' + ', '.join(c(k) for k in ('tree', 'rose', 'europe', 'study', 'jaipur', 'mirror', 'sari', 'shawl', 'punjab', 'coast', 'colcha', 'block'))),
   ('and by', 'The Met, New York: ' + ', '.join(c(k) for k in ('patola', 'japan', 'tent', 'rumal', 'bedcover', 'cows'))),
   ('We took', 'the tree on the first page, nine rolls for the shelf, ten patches for the quilt, a gold edge, and a block to copy')],
  size=(.785, .44), extra='cloths', sheets=[]),
 dict(id='bird', h='This page stays empty',
  p=['J. G. Keulemans drew him on stone for a big book about nothing but rollers. He was the first one we borrowed, and he has been showing you round ever since.', 'We’ve asked him to go back. He won’t. The play ends the same way.'],
  rows=[('Made by', 'J. G. Keulemans, for H. E. Dresser’s <cite>Monograph of the Coraciidae</cite>, 1893'), ('Kept by', a(DRE, 'Cornell University Library')), ('We took', 'one blue bird')],
  size=(1.0, .72), sheets=[
   ('bird', 'Coracias indicus', 'He left in such a hurry that one of his feet is still on the branch.', DRE, [('He was called happiness', 'history#blue-bird'), ('The bird who was at home all along', 'stories#blue-bird')], (15, 0, 68, -2), (7, 0, 88, -2), 1)]),
 dict(id='ours', h='These have nowhere to go back to',
  p=['Eleven houses, a loom, a boat that flies, half a quilt, waffles, puppets, seals and stamps: whatever you didn’t find above we drew ourselves, line by line, the way engravers do.', 'Nearly all the colours are ours as well, because the old prints were black. Please don’t quote us on the colour of a unicorn.'],
  rows=[], size=(1.26, 1.04), extra='ours', sheets=[]),
 dict(id='letters', h='Letters with a past',
  p=['Claude Garamont cut letters in Paris. After he died, Christoffel Plantin bought many of his steel punches, and they’re still in Plantin’s house in Antwerp. He’s the printer of Akbar’s Bible, the one the cranes keep asking about.', 'Our headings follow a sheet from Frankfurt that showed Garamont’s letters off in 1592. What you’re reading now is Tiro, and it speaks Hindi too.'],
  rows=[('Headings', '<a href="https://fontsource.org/fonts/eb-garamond" rel="noopener">EB Garamond</a>, by Georg Duffner and Octavio Pardo, the slanted letters after Robert Granjon'), ('Text', '<a href="https://www.tiro.com/fonts/tiro-devanagari-hindi" rel="noopener">Tiro Devanagari Hindi</a>, by John Hudson and Fiona Ross, the slanted letters by Paul Hanslow, Tiro Typeworks'), ('Licence', 'SIL Open Font License, both of them')],
  size=(1.3, .9), extra='letters', sheets=[]),
 dict(id='emblems', h='Two emblems',
  p=['The arms belong to the Kingdom of Belgium. We carry them only as long as the Embassy lets us. The drawing we’re using for now will make room for the Embassy’s own.', 'The other emblem is that of Inspire Talent Hub.'],
  rows=[('Drawing', 'From Wikimedia Commons, as far as we know by ' + a('https://commons.wikimedia.org/wiki/User:Sodacan', 'Sodacan') + '. The inks and the paper are ours'), ('Licence', a('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0') + ', and that goes for our version too')], size=(1.5, 1.3), extra='emblems', sheets=[]),
 dict(id='facts', h='And the facts?', p=['{n} of them, each with the people we asked. Where they disagreed we said so, or left it out. If you know better, <a href="mailto:info@inspiretalenthub.in?subject=A%20fact%20to%20check">write to us</a>. We mean that.'], rows=[], size=None, extra='facts', sheets=[]),
]
STAMP = [('nl', 'Terug'), ('fr', 'Rendu'), ('de', 'Zurück'), ('hi', 'वापस')]

# things we drew ourselves, standing on one line: (picture, width, height, left in %, width in %, how far the line is below, order)
OURS = [('h-winds', 487, 865, 1, 25, 14, 1), ('h-guild', 403, 813, 27, 19, 14, 1), ('h-nouveau', 393, 655, 47, 22, 14, 1), ('h-kerala', 571, 603, 69, 30, 14, 1), ('t-kathputli', 244, 420, 8, 14, 3, 3), ('t-woltje', 187, 420, 25, 10.5, 3, 3), ('t-chai', 382, 373, 39, 15, 3, 3), ('t-bicycle', 420, 256, 56, 24, 3, 3), ('t-letterbox-2x', 269, 420, 84, 13, 3, 3), ('t-airboat', 420, 279, 53, 23, 72, 2)]
SAMPLES = [('s-lace', 460, 330, 0, 2, 47, -4), ('s-chikan', 400, 300, 46, 0, 44, 3), ('s-album', 360, 340, 8, 47, 38, 3.5), ('s-gold', 440, 205, 44, 45, 50, -2.5), ('s-seal', 240, 238, 60, 71, 24, 5)]
PHONE = [(-1, 0, 62, -4), (42, 22, 58, 3), (0, 43, 50, 3), (36, 63, 63, -3), (12, 78, 36, 5)]

# the swatch book: where each swatch lies, on a desk and on a phone (x, y, width, turn)
SWATCH = {
 'tree': ((0, 0, 34, -2.5), (-2, 0, 52, -2.5)), 'japan': ((34, 1, 32, 2), (0, 20.5, 46, 2)), 'rose': ((66.5, 0, 33, -1.5), (50, 1, 50, 2)),
 'sari': ((-1, 24, 26, 2), (-1, 34, 33, -2.5)), 'mirror': ((25.5, 19, 36, -2.5), (29, 32.5, 43, 2)), 'tent': ((60, 21, 25, 3), (43, 18.5, 32, -3)), 'patola': ((79, 23.5, 23, -3), (71, 19.5, 30, 2.5)),
 'study': ((0, 43, 30, -3), (66, 45.5, 35, 3)), 'jaipur': ((30, 37.5, 23, 2.5), (42, 45.5, 30, -2)), 'cows': ((50, 41, 33, -1.5), (-1, 47.5, 45, 2.5)), 'shawl': ((80, 41.5, 22, 3), (70, 32, 31, -2)),
 'coast': ((0, 60.5, 27, 2.5), (40, 57.5, 31, 2.5)), 'europe': ((25, 55.5, 34, -2), (36, 70.5, 47, 1.5)), 'punjab': ((57, 63, 26, 2), (-1, 64.5, 38, -2)), 'rumal': ((79.5, 59.5, 22, -2.5), (70, 57.5, 31, -3)),
 'colcha': ((29, 71, 25, 3), (36, 82, 32, -3)), 'bedcover': ((3, 79.5, 27, -3), (2, 80, 36, 3)), 'block': ((54, 81, 22, -7), (67, 82, 32, 5))}


def sheet(s):
    I, t, say, href, met, d, m, z = s; blank = I == 'empty'; H = dict(w=760, h=1101, p=[]) if blank else HOME[I]
    st = '--x:%g;--y:%g;--w:%g;--r:%gdeg;--X:%g;--Y:%g;--W:%g;--R:%gdeg;--z:%d;--a:%.4f' % (*d, *m, z, H['w'] / H['h'])
    page = '<i class="pg blank"></i>' if blank else f'<img class="pg" src="art/home/{I}.webp" alt="" width="{H["w"]}" height="{H["h"]}" loading="lazy" decoding="async">'
    pcs = ''.join('<img class="pc" data-n="%s" src="art/%s.webp" alt="" width="%d" height="%d" loading="lazy" decoding="async" style="left:%g%%;top:%g%%;width:%g%%;--t:%gdeg">' % (p['src'], p['src'], *real(p['src']), p['x'], p['y'], p['w'], p['r']) for p in H['p'])
    links = '<p class="met">You met it here: ' + ', '.join(f'<a href="{E(u)}">{E(n)}</a>' for n, u in met) + '</p>' if met else ''
    return f'''<figure class="pl" id="pl-{I}" style="{st}"><a class="hit" href="{E(href)}" rel="noopener" aria-label="{E(t)}: look at the sheet">{page}<span class="pw">{pcs}<i class="rim"></i></span></a><figcaption class="cap"><h3>{E(t)}</h3><p>{E(say)}</p>{links}</figcaption></figure>'''


_size = {}
def real(n):
    """width and height of a webp, read from its header"""
    if n in _size: return _size[n]
    b = open(os.path.join(HERE, '..', '..', 'belgium', 'art', n + '.webp'), 'rb').read(32); k = b[12:16]
    if k == b'VP8X': w, h = 1 + int.from_bytes(b[24:27], 'little'), 1 + int.from_bytes(b[27:30], 'little')
    elif k == b'VP8L': v = int.from_bytes(b[21:25], 'little'); w, h = (v & 0x3fff) + 1, (v >> 14 & 0x3fff) + 1
    else: w, h = int.from_bytes(b[26:28], 'little') & 0x3fff, int.from_bytes(b[28:30], 'little') & 0x3fff
    _size[n] = (w, h); return w, h


def extra(k):
    if k == 'samples': return ''.join(f'<img class="sw" src="art/home/{n}.webp" alt="" width="{w}" height="{h}" loading="lazy" decoding="async" style="--x:{x};--y:{y};--w:{b};--r:{r}deg;--X:{m[0]};--Y:{m[1]};--W:{m[2]};--R:{m[3]}deg">' for (n, w, h, x, y, b, r), m in zip(SAMPLES, PHONE))
    if k == 'cloths': return ''.join('<a class="sw" data-c="%s" href="%s" rel="noopener" tabindex="-1" style="--x:%g;--y:%g;--w:%g;--r:%gdeg;--X:%g;--Y:%g;--W:%g;--R:%gdeg"><img src="art/home/c-%s.webp" alt="" width="%d" height="%d" loading="lazy" decoding="async"></a>' % (n, E(CLOTH[n][1]), *d, *m, n, *real('home/c-' + n)) for n, (d, m) in SWATCH.items())
    if k == 'ours': return '<i class="gr"></i>' + ''.join(f'<img class="our" src="art/cut/{n}.webp" alt="" width="{w}" height="{h}" loading="lazy" decoding="async" style="--x:{x};--w:{b};--b:{y};z-index:{z}">' for n, w, h, x, b, y, z in OURS)
    if k == 'letters': return '<span class="ty f1">Aa Gg Qq &amp;</span><span class="ty f2">Curiosity, 1592</span><span class="ty f3" lang="hi">जिज्ञासा</span><span class="ty f4">What are we waiting for now?</span><span class="ty f5" lang="hi">अब किसका इंतज़ार है?</span>'
    if k == 'emblems': return '<img src="art/cut/arms.webp" alt="The arms of the Kingdom of Belgium" width="378" height="460" loading="lazy"><span aria-hidden="true">×</span><img src="art/cut/ith.webp" alt="The emblem of Inspire Talent Hub" width="382" height="460" loading="lazy">'
    return ''


def opening(): return f'<h1>{E(OPEN[0])}</h1><div class="say"><p class="lede">{E(OPEN[1])}</p><p class="hint mv">{E(OPEN[2])}</p></div>'


def ledger():
    import belgium_sources as S
    n = sum(len(F) for _, F in S.FACTS); o = []; j = 0
    for i, e in enumerate(LEDGER, 1):
        rows = ''.join(f'<div><dt>{t}</dt><dd>{d}</dd></div>' for t, d in e['rows'])
        back = ''
        if e['id'] == 'bird': back = '<p class="back"><span>Returned</span><b class="stp out" lang="nl">Uitgeleend</b><span class="so">not yet</span></p>'
        elif e['sheets']: l, w = STAMP[j % 4]; j += 1; back = f'<p class="back"><span>Returned</span><b class="stp" lang="{l}">{w}<time></time></b></p>'
        x = e.get('extra'); pile = ''
        if e['size']: pile = '<div class="pile%s" style="--A:%g;--B:%g"%s>%s</div>' % (' ' + x if x else '', *e['size'], ' aria-hidden="true"' if x in ('samples', 'cloths', 'ours', 'letters') else '', extra(x) if x else '\n'.join(map(sheet, e['sheets'])))
        if x == 'facts': pile = '<div class="drs">' + S.lists() + '</div>'
        ps = ''.join('<p>%s</p>' % p.replace('{n}', str(n)) for p in e['p'])
        o.append(f'<li class="en" id="{e["id"]}"><b class="no" aria-hidden="true">{i}</b><div class="tx"><h2>{E(e["h"])}</h2>{ps}{"<dl>" + rows + "</dl>" if rows else ""}</div>{pile}{back}</li>')
    return '\n'.join(o)


if __name__ == '__main__':
    print(sum(len(p.split()) for e in LEDGER for p in e['p']), 'words in the entries,', sum(len(s[2].split()) for e in LEDGER for s in e['sheets']), 'in the captions')
