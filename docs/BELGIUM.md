# The Curiosity Exchange

The site for Inspire Talent Hub and the Embassy of Belgium in India. Everything is in the folder `belgium/`, and lives on the branch
`belgian-embassy-inspire-talent-hub`. The main site and its branch know nothing about it.

**It is a proposal.** While that is so, nobody can register or be charged, every page says so in its footer and on its last printed line, and
search engines are asked to stay away. Section 3 says how to open it.

| Part | What it covers |
|---|---|
| [1. The pages](#1-the-pages) | What there is, and what moves |
| [2. To settle with the Embassy](#2-to-settle-with-the-embassy) | Before anybody else sees it |
| [3. Opening, closing, changing a price](#3-opening-closing-changing-a-price) | One file, one switch, one command |
| [4. Changing words, facts and stories](#4-changing-words-facts-and-stories) | Where each text lives |
| [5. How it is made](#5-how-it-is-made) | The look, the scenes, the thread, the cart |
| [6. When something is missing](#6-when-something-is-missing) | Old computers, no scripts, less movement, paper |
| [7. Checks](#7-checks) | What to run before you push |
| [8. Sources](#8-sources) | Every fact, with its links |

---

## 1. The pages

| Page | What it is | What comes to life |
|---|---|---|
| `belgium/` (`index.html`) | The start page: what the collaboration is, the six competitions, the prizes, all of India on one quilt, how it works, what else Inspire Talent Hub offers, the questions people ask first | A dyers’ yard. Two printed trees part, a lion and a peacock are pulled apart into their four inks, and behind them six cloths hang to dry, one for each competition: a belfry grows storey by storey, two cranes ask the history quiz, a candle listens while you write, five flowers play Raga Bhupali, a comic waits for its last bubble, a rooster gives you one minute. Then coins, printing blocks, a certificate on a roller, a chain of paper children, rolls of old cloth, six dyes |
| `history.html` | Ten stories that Belgium and India share, as one long scroll. Until December 2026 this was the start page | The bouquet colours itself, the unicorn's fence opens, the page becomes a ship, the triptych unfolds, the peacock opens its fan, the square gets its carpet |
| `competitions.html` | Fourteen competitions, each with its own flower, and the cart, which is a vase (`#/vase`) | Flowers fly into the vase, the red thread runs from one to the next |
| `register.html` | Registration, written as a letter | The bird writes with one of his own feathers |
| `payment.html` | The letter folds itself into an envelope, gets its stamps and is sealed. Pressing the seal pays | Folding, stamps, wax |
| `confirmed.html` | The receipt | Your flowers lie down in the carpet on the Grand-Place |
| `collaboration.html` | Who brings what, two letters of introduction, what the two countries have already done together | Seven elephants get an eighth out of a hole |
| `field-guide.html` | Eleven paper houses, thirty-three rooms: language, government, food, cloth, comics, numbers, music, festivals… | You knock, the front opens, the things inside stand up |
| `stories.html` | The ten stories in full, with what is true about them | A loom weaves a picture for each |
| `rules.html` | Twelve promises under red and green wax | A charter unrolls |
| `questions.html` | Twenty questions: the fox asks, the jackal answers | Balloons above a little stage |
| `credits.html` | Where every picture comes from, and all sources | The cut-outs fly home to the prints they came from; a book of eighteen swatches lights up with their names |

## 2. To settle with the Embassy

The site says nothing that hasn't been agreed as if it had been. These points are open:

1. **The name and the arms in writing.** The arms on the pages come from Wikimedia Commons. Ask for the official file and the rules for using it,
   then replace `art/cut/arms.webp`, `arms-s.webp` and the left half of `art/emblem.webp`.
2. **The competitions.** The start page introduces six: policy paper, history quiz (with quick quizzes all season), poetry, song or band, comic,
   speaking. `competitions.html`, the cart, the letter and the payment still work with the fourteen earlier drafts, for Classes 6 to 12, ₹500 each,
   40% less for a school with fifteen or more. They change once the details of the six are settled. All of it can change.
3. **Dates, prizes and judges.** Left out on purpose. The start page says “to be announced” until `SEASON` in `belgium/js/programme.js` has the
   size of the prize pool, the day registration opens, the last day to send something in and the day of the results.
4. **What we ask of the Embassy:** the four wishes in its letter on `collaboration.html`.
5. **The Dutch, French, German and Hindi.** Somebody who grew up with each language should read those lines once.
6. **What we could not confirm.** Section 8 ends with a list. None of it is on the pages; if the Embassy knows better, it can be.
7. **Personal details.** If the Embassy will see names or work of students, `privacy.html` has to say so first.
8. **Who announces it, and when.** Until then the address stays between the two of you.

## 3. Opening, closing, changing a price

Everything that is a decision stands at the top of `belgium/js/programme.js`. The pages, the cart and the payment function all read it, so a
price is only ever written there.

**To open registration**, all of this is needed. One step alone does nothing, so it can't happen by accident.

1. In `belgium/js/programme.js`: `status: 'open'`, and `closes: '2027-03-31T23:59:59+05:30'` with the real date.
2. `python3 tools/site/belgium.py`. The proposal lines disappear and search engines are let in.
3. `python3 tools/site/sitemap.py`. The pages join the sitemap.
4. In Cloudflare, for the environment that visitors use: `EXCHANGE_OPEN` = `yes`, next to the two Razorpay keys that Talent Utsav already uses.
5. `node tools/check/run.js belgium`, push, then register once with a real card for the smallest amount and refund it.

**To close it:** `status: 'closed'`, then step 2. The pages stay, the cart says that registration is over. If it has to be quick, delete
`EXCHANGE_OPEN` in Cloudflare: from that moment on nobody can pay.

**To change a price, the school saving, a class or a team size:** the same file, then step 2. The amount is worked out again on the server
(`functions/api/exchange-order.js`), so a page that somebody has tampered with can't change it.

**To add or drop a competition:** one entry in `COMPETITIONS` in the same file (the marks have to add up to 100), then step 2. A new one
needs a flower, `art/cut/f-<name>.webp`.

Registrations arrive in Razorpay, in the notes of each order, exactly like those for Talent Utsav, and in the KV store `REGISTRATIONS` if
there is one.

## 4. Changing words, facts and stories

After each of these: `python3 tools/site/belgium.py`.

| What | Where |
|---|---|
| Titles, descriptions, header, menu, footer, the cloth each page hangs on | `tools/site/belgium.py` |
| The start page | `tools/site/belgium_six.py`; the six competitions, their questions, last lines and topics in `SIX` in `belgium/js/programme.js`; the first words in the page itself |
| Rules, questions | `tools/site/belgium_words.py` |
| The ten stories on the loom | `tools/site/belgium_tales.py` |
| The houses of the field guide | `tools/site/belgium_street.py` |
| Where the pictures come from | `tools/site/belgium_credits.py`, `belgium_home.json` |
| Every fact and its sources, also section 8 below | `tools/site/belgium_sources.py` |
| The ten scenes of `history.html`, the collaboration, the letter | in the page itself |

Anything between `<!--be:…-->` and `<!--/be:…-->` in a page is written by the script, so change it there and not in the page. After a change
to a style sheet, raise `V` in `belgium.py`, or visitors keep the old one for a while.

How we write there: short, warm, no claim without a source, legends called legends, no made-up quotes, no promise the main site doesn't make.

## 5. How it is made

No framework, no build step, no request to another server. Plain HTML, CSS and modules, like the main site.

**The look.** Indian dyes on cotton, with old engravings from Antwerp, Amsterdam and India on top, cut out with a white edge as if by scissors.
Every page hangs on a cloth of its own and the weave always shows, so no colour is ever flat:

| Dye | Cloth | Words on it | Pages |
|---|---|---|---|
| Indigo | `#1d3c96`, deep `#1d2f73`, night `#1b2c70` | cream `#fff3d9` | rules, receipt, footer, headings on cotton |
| Madder | `#b81f2d` | cream | buttons, history quiz, the red thread |
| Turmeric | `#f3b02a` | ink `#1d1822`, headings `#8c1220` | registration, payment, “How it works” |
| Rani pink | `#cc1f70` | cream | song, the wishes on the collaboration page |
| Leaf green | `#1f6b43` | cream | stories, comic, what each of the two brings |
| Saffron | `#f7ae40`, deep `#f0953f` | ink, headings indigo | collaboration, speaking |
| Plum | `#5a2a6e` | cream | credits |
| Washed indigo | `#b9d5f7` | ink | questions, the certificate |
| Cotton | `#fdf3dc` | ink, headings indigo | start page, header, history without movement |

The field guide has a cloth for each house, and the competitions keep to washed tones until that page is made again.

In `css/belgium.css` a page sets its cloth with `--cloth` on the body. `.wv` is one more cloth further down the page (its dye is `--g`), `.hem` puts
a printed border along its upper edge, `.dkc` says that the cloth is dark: cream words, turmeric buttons. The red thread goes through every page,
and the blue bird leads.

**Letters.** Titles in EB Garamond, drawn after a sheet of type printed in 1592, text in Tiro, Hindi in Tiro Devanagari. Words inside pictures are
printed at twice the size they are shown at (files that end in `-2x`) and in nearly black ink. Do the same with new ones, or they look soft next to
the text of the page.

| Files in `belgium/` | What they do |
|---|---|
| `js/story.js`, `js/gl.js`, `js/kit.js`, `js/worlds/*.js` | The scenes: a small WebGL engine, a paper shader, one file for each scene. `yard.js` and `coins.js` belong to the start page, `laid.js` is the carpet on `confirmed.html`, the other ten are `history.html` |
| `js/history.js` | Starts the ten scenes, the pins, “Play the story” |
| `js/home.js` | Starts the yard and the coins, and runs the six things to try: storeys, quiz, last line, five notes, last bubble, one minute |
| `js/sewing.js` | The start page below the coins: quilt, printing blocks, certificate, paper children, rolls of cloth, dyes |
| `js/thread.js`, `js/guide.js`, `js/bird.js` | The red thread, the bird |
| `js/basket.js`, `js/vase.js` | The cart: what is in it (kept in the visitor's own browser as `ith_vase`), and the bouquet it becomes |
| `js/pick.js`, `letter.js`, `envelope.js`, `seal.js`, `kept.js` | Choosing, registering, folding, paying, the receipt |
| `js/herd.js`, `street.js`, `tell.js` + `cloth.js`, `charter.js`, `ask.js`, `back.js` + `pegs.js` | One page each |
| `js/burin.js`, `js/houses.js` | A drawing pen that hatches like an engraver, and eleven façades drawn with it. The history page draws its square, cliffs, triptych and chocolates while it loads. The houses, the things inside them, the loom and the stage of the questions were drawn beforehand: `tools/belgium-art/` |
| `css/belgium.css` | Cloth, letters, buttons, header, menu, footer, the scroll scenes. `home.css` is the start page; the other sheets belong to one or two pages each |
| `art/*.webp` | Sheets for the WebGL scenes. Their colours are codes for the paper shader, so they look odd on their own |
| `art/cut/*.webp` | Finished cut-outs for the pages: `f-` flowers, `h-` houses, `t-` things, `s-` seals, `l-` loom, `q-` the stage of the questions |
| `art/cotton/` | The weave, the printed borders and everything on the start page: the sheets for the yard and the coins, patches of the quilt (`q/`), printed blocks (`p-`), rolls of cloth (`s-`), loose flowers (`c-`) |
| `art/home/` | The credits page: the prints the cut-outs fly home to, the washing line, the swatches (`c-`) |
| `art/still/*.webp` | One picture for each scene, for paper and for computers that can't show the scenes. Those that begin with `y-` belong to the start page. `cover.jpg` is what WhatsApp shows |

**Every window.** Every scroll scene is composed twice: for a wide screen (16:9) and for a phone held upright. In between the camera steps
back, so that the words keep their own side of the picture (`open()` in `js/story.js`), and in low windows the letters get smaller. The street of the
field guide needs 900 by 560 pixels; anything smaller gets the houses one below the other. In the yard the words stand on the cloth itself, so each
competition turns its page once: first what it is, then something to try.

**One page becomes the next** like a sheet that is lifted off a pile (`@view-transition`). Until a page's script has started, only its title
shows; if the script never comes, everything appears by itself after three seconds.

**The start address.** On a host that begins with `belg` the front page leads straight to `/belgium/` (`functions/index.js`). Everywhere else
the ordinary home page stays as it is.

**Drawing something new.** `python3 tools/belgium-art/draw.py things waffle --to /tmp/look` draws one of the things again and puts it on the
old paper; without `--to` it goes straight into `art/cut/`. A new thing is one more function in `tools/belgium-art/things.js`: which shapes
there are, their colour, and from which side they are in shade. The pen does the outline and the hatching. The pictures cut out of old prints
were made by hand, one by one, and aren't covered by this.

## 6. When something is missing

| Missing | What the visitor gets |
|---|---|
| A graphics card, or WebGL gives up on the way | The start page and the history page turn into illustrated articles at the same place. Too slow for the scenes: the same. `?move` insists on the scenes, `?plain` on the article |
| Movement (the visitor's own setting) | No scroll scenes, no flying, everything readable at once |
| Scripts | Every story, rule, fact and competition can be read, and whatever couldn’t work is left out. Registering needs scripts, and the page says so |
| A screen | Every page has a layout for A4: the start page on five sheets with all seven answers opened, the field guide on four, the ten stories on five, the fourteen briefs with their marks on five, the collaboration on three |
| The internet, in the middle of paying | The letter stays written and the vase stays full; the page says what happened and that nothing was charged |

## 7. Checks

```
node tools/check/run.js belgium                                        everything, about five minutes on four cores
node tools/check/run.js "node tools/check/belgium.js 390x844 0/1 '' rules,questions"       some pages at one size
node tools/check/run.js "node tools/check/belgium_shapes.js 1024x768 844x390"              do the words still have their place in these windows?
node tools/check/run.js "node tools/check/exchange.js walk"            choose, register, pay, receipt, with a pretend Razorpay
node tools/check/run.js "node tools/check/belgium_paper.js"            prints every page and looks for missing texts and empty sheets
python3 tools/check/belgium_files.py                                   links, anchors, ids and pictures, in seconds
python3 tools/site/belgium.py --check                                  has somebody changed a generated part by hand?
```

After making a text longer, run the third one, with the window sizes: it says which text doesn’t fit, in which window, and by how much.

The page check reads every page from top to bottom at five sizes: as a visitor, with less movement, without WebGL and without scripts. The
exchange check pays with a pretend Razorpay, breaks the connection halfway, tampers with prices and tries to get in while the door is shut.

What no check can do: pay with a real card, and tell how smoothly it runs on a real phone. Do both once before it opens.

**Fonts and pictures.** The fonts are under the SIL Open Font License and lie in `fonts/`. The engravings, paintings and lace come from museums and libraries that
have put them in the public domain; `credits.html` names each one. The royal arms are the exception, see section 2.

## 8. Sources

Written by `tools/site/belgium_sources.py`. Change them there.

<!--be:sources-->
### The blue bird

- Maurice Maeterlinck of Ghent wrote The Blue Bird. It was first played in 1908: two children look for the bird everywhere, find that it was at home all along, and then it flies away. [The play itself, Project Gutenberg](https://www.gutenberg.org/files/8606/8606-h/8606-h.htm), [Oxford Reference](https://www.oxfordreference.com/view/10.1093/oi/authority.20110803095513461), [The Telos](https://thetelos.org/the-blue-bird-loiseau-bleu-maurice-maeterlinck/), [Wikipedia](https://en.wikipedia.org/wiki/The_Blue_Bird_(play))
- He received the Nobel Prize in Literature in 1911, Rabindranath Tagore in 1913. [Nobel Prize, 1911](https://www.nobelprize.org/prizes/literature/1911/summary/), [Nobel Prize, 1913](https://www.nobelprize.org/prizes/literature/1913/tagore/facts/)
- In India the roller is called neelkanth, blue throat, after Shiva. Seeing one on Dussehra is lucky, which is why people still trap them. That is against the law. [India TV](https://www.indiatvnews.com/photos/lifestyle-why-is-it-considered-auspicious-to-see-the-neelkanth-bird-on-dussehra-know-interesting-facts-and-popular-perception-behind-it-2025-10-02-1010993), [The Better India](https://thebetterindia.com/36788/a-dussehra-superstition-is-killing-this-beautiful-bird-heres-how-we-can-save-it), [Wikipedia: Indian roller](https://en.wikipedia.org/wiki/Indian_roller)
- Shiva drank the poison that came out of the churned ocean, and it turned his throat blue. [Wikipedia: Samudra manthan](https://en.wikipedia.org/wiki/Samudra_manthan), [Isha](https://isha.sadhguru.org/mahashivratri/shiva/shiva-blue-throat/), [Zee News](https://zeenews.india.com/entertainment/and-more/here-s-why-lord-shiva-is-also-known-as-neelkantha_1911729.html)
- Tagore’s play about a boy at a window and a letter is Dak Ghar, The Post Office. [Wikipedia](https://en.wikipedia.org/wiki/The_Post_Office_(play)), [The Wire](https://thewire.in/history/rabindranath-tagore-warsaw-concentration-camp)

### Flowers, vases and a unicorn

- Pierre-Joseph Redouté was born in Saint-Hubert, which is in Belgium today, and painted flowers for queens in Paris. [Wikipedia](https://en.wikipedia.org/wiki/Redout%C3%A9), [Bonjour Paris](https://bonjourparis.com/history/pierre-joseph-redoute-the-raphael-of-botanica/), [Swaen](https://www.swaen.com/Pierre-Joseph-Redoute.php)
- Indian artists drew the plants of the Coromandel coast for William Roxburgh; the first volume came out in 1795. [Biodiversity Heritage Library](https://www.biodiversitylibrary.org/bibliography/467), [Kew: Butea frondosa](https://images.kew.org/botanical-art/butea-frondosa-willd-654432.html), [Google Arts & Culture](https://artsandculture.google.com/incognito/story/jwWRUvUKEJ7hpA)
- Vishnupersaud and Gorachand drew for Nathaniel Wallich in Calcutta. [Royal Botanic Garden Edinburgh](https://stories.rbge.org.uk/archives/40590), [Government Art Collection](https://artcollection.dcms.gov.uk/person/prasad-vishnu), [Wikipedia](https://en.wikipedia.org/wiki/Plantae_Asiaticae_Rariores)
- The Hortus Malabaricus, printed in Amsterdam, has the plants of Malabar with their names in Malayalam. [Wikipedia](https://en.wikipedia.org/wiki/Hortus_Malabaricus), [Magdalen College, Oxford](https://www.magd.ox.ac.uk/blog/hortus-malabaricus-a-botanical-and-linguistic-treasure/)
- Flowers from Antwerp prints were copied at the Mughal court, Collaert’s among them. A vase on the Taj Mahal is very close to one of his. [British Library](https://britishlibrary.typepad.co.uk/asian-and-african/2014/03/mughal-flower-studies-and-their-european-inspiration.html), [The Met](https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-five/chapter-four/featured-works-of-art/image-30), [Virginia Museum of Fine Arts](https://vmfa-museum-production-storage.s3.amazonaws.com/f03c12b3-3a66-4112-a8f2-baefdbf6eddd/MughalsLargePrintGuide.pdf)
- In 1620 the emperor Jahangir went to Kashmir, and his painter Mansur painted more than a hundred of its flowers. [Rana Safvi](https://ranasafvi.com/ustad-mansur-emperor-jehangirs-master-painter/), [Wikipedia](https://en.wikipedia.org/wiki/Ustad_Mansur)
- A Bible in five languages, printed in Antwerp, was given to Akbar in 1580. [The Heritage Lab](https://www.theheritagelab.in/akbar-favourite-books/), [Paper on Academia](https://www.academia.edu/39817415/Being_Like_Jesus_and_Mary_The_Jesuits_the_Polyglot_Bible_and_Other_Antwerp_Print_Works_at_the_Mughal_Court)
- The unicorn tapestries were woven in the southern Netherlands around 1500. Of the 101 kinds of plants in the set, 85 have been identified. The red drops are pomegranate juice. They were looted, are said to have covered potatoes, and were found again in the 1850s. [The Met, the unicorn rests in a garden](https://www.metmuseum.org/art/collection/search/467642), [The Met, the set](https://www.metmuseum.org/art/collection/search/467637), [The Met, audio guide](https://www.metmuseum.org/audio-guide/69), [The Cloisters, garden blog](https://blog.metmuseum.org/cloistersgardens/2011/01/28/name-that-plant/), [Wikipedia](https://www.wikipedia.org/wiki/Unicorn_Tapestries), [World History](https://worldhistory.org/image/12962)
- Ctesias, a Greek doctor, wrote about one-horned wild asses in India around 400 BC. [Theoi](https://www.theoi.com/Thaumasios/HippoiMonokerata.html), [Wikipedia](https://en.wikipedia.org/wiki/Indica_(Ctesias)), [World History](https://www.worldhistory.org/article/1629/the-unicorn-myth/)
- The animal with one horn on many seals of the Indus cities is about four thousand years old. [The Met](https://www.metmuseum.org/art/collection/search/324062)
- Rishyasringa of the Mahabharata has a horn on his head. That he and the unicorn are related is an idea, not a fact. [Wikipedia](https://en.wikipedia.org/wiki/Rishyasringa), [Wisdom Library](https://www.wisdomlib.org/hinduism/book/the-mahabharata-third-book/d/doc7389.html), [Schaufelberger and Vincent](https://www.oocities.org/harindranath_a/maha/rishya1.html)
- The Flower Carpet lies on the Grand-Place in Brussels for a few days every second August. Since 2024 it has been mostly dahlias. [brussels.be](https://www.brussels.be/flower-carpet), [flowercarpet.be](https://flowercarpet.be/), [Euronews](https://www.euronews.com/culture/2026/08/14/brussels-central-square-transformed-into-giant-japan-inspired-flower-carpet), [Colossal](https://www.thisiscolossal.com/2026/08/brussels-grand-place-flower-carpet-dahlias-hokusai/), [The Brussels Times](https://www.brusselstimes.com/brussels/2267809/brussels-world-famous-flower-carpet-returns-to-grand-place-on-13-august), [Wikipedia](https://en.wikipedia.org/wiki/Flower_Carpet_(Brussels))
- In Kerala a pookkalam, a round carpet of petals, is laid at the door for Onam. [Kerala Tourism](https://www.keralatourism.org/kerala-article/2021/pookkalam-onam/1104), [Google Arts & Culture](https://artsandculture.google.com/story/1QVhEbpQ27dSVA), [Wikipedia](https://en.wikipedia.org/wiki/Onam)
- Crown imperials smell of fox, and gardeners say it keeps the moles away. [Chemistry World](https://chemistryworld.com/news/not-on-my-back-lawn/3002965.article), [inkl](https://www.inkl.com/news/crown-imperial-an-aristocrat-among-fritillaries)

### The red thread

- Rode draad, fil rouge, roter Faden: whatever holds a story together. Goethe took the picture from the ropes of the English navy, in a novel of 1809. [Hrčak](https://hrcak.srce.hr/file/403113), [Language Log](https://languagelog.ldc.upenn.edu/nll/?p=55439), [La culture générale](https://www.laculturegenerale.com/fil-rouge-definition-origine-expression/), [QuillBot](https://quillbot.com/de/blog/redewendungen/roter-faden/), [Wikipedia: Elective Affinities](https://www.wikipedia.org/wiki/Elective_Affinities)
- In India a red thread, kalava or mauli, is tied round the wrist. [Wikipedia: Kautuka](https://en.wikipedia.org/wiki/Kautuka), [Daily Jagran](https://www.thedailyjagran.com/spiritual/what-is-the-significance-of-wearing-a-red-thread-around-the-wrist-in-hinduism-10321615)
- Serena, who learned lace from a spider’s web in Bruges, was very probably made up in 1867. [Lace in Context](https://laceincontext.com/?p=656)
- Flanders was one of the great places for bobbin lace. [The Met](https://www.metmuseum.org/en/essays/textile-production-in-europe-lace-1600-1800)
- Chikankari is the white embroidery of Lucknow. [Ministry of Textiles, India](https://handicrafts.gov.in/crafts/All_Crafts/Craft_Categories/Textile/Embroidery/Lucknow_Chikankari/ChikankariWebPage.html), [Gulf News](https://gulfnews.com/world/asia/india/embroidery-of-lucknow-a-stitch-in-timelessness-1.2208925)
- Kantha: old saris sewn into new cloth, often with the story in the stitches. [V&A](https://www.vam.ac.uk/articles/kantha-a-south-asian-quilting-tradition), [Google Arts & Culture](https://artsandculture.google.com/story/GgVBd2umdnlJLA)
- Brussels tapestries were woven from the back, by several weavers side by side, with the drawing under the threads. From 1528 the big ones had to be signed at the edge with two Bs and a red shield. [The Met, how tapestries were made](https://www.metmuseum.org/en/essays/how-medieval-and-renaissance-tapestries-were-made), [The Met, 1400 to 1600](https://www.metmuseum.org/essays/european-tapestry-production-and-patronage-1400-1600), [Wikipedia](https://en.wikipedia.org/wiki/Brussels_tapestry)
- Kani shawls from Kashmir are woven with many small wooden needles, from a written code. [Ministry of Textiles, India](https://handicrafts.gov.in/crafts/All_Crafts/Craft_Categories/Textile/Other_Textiles_Based/Kani_Shawl/KaniWebPage.html), [Textile Society of America](https://digitalcommons.unl.edu/tsaconf/952), [Incredible India](https://www.incredibleindia.gov.in/en/jammu-and-kashmir/kani-shawl)
- Schering en inslag, warp and weft, is Dutch for something that happens all the time. [Onze Taal](https://onzetaal.nl/schatkamer/lezen/uitdrukkingen/schering-en-inslag)
- Kabir of Varanasi, a weaver, sang of the body as a finely woven cloth. The song is still sung. [Rekhta](https://rekhta.org/scholar/jhini-jhini-bini-chadariya-kabir-s-metaphorical-system-and-human-existence/), [Gaatha](https://gaatha.com/?p=912), [PARI](https://ruralindiaonline.org/article/kabir-and-the-fraying-fabric-of-dindori-weavers), [Siddha Yoga](https://siddhayoga.org/poetry-of-saints/kabir/cadariya-jhini-re-jhini)

### Foxes, jackals and comics

- Van den vos Reynaerde was written in Flemish around 1250 to 1260 by Willem, who also made Madoc, a book that is lost. [The Low Countries](https://the-low-countries.com/article/why-reynard-the-fox-and-flanders-are-inseparable), [DBNL, the text](https://www.dbnl.org/tekst/_vos001vosr25_01/_vos001vosr25_01_0009.php), [Wikipedia](https://en.wikipedia.org/wiki/Van_den_vos_Reynaerde), [Wikipedia: Willem](https://en.wikipedia.org/wiki/Willem_die_Madoc_maecte)
- Under the gallows the fox tells the king about a treasure, promises to go on a pilgrimage, and walks free. The bear he had sent to the honey got stuck in the tree. [Herman Pleij, in The Low Countries](https://the-low-countries.com/wp-content/uploads/2024/08/TLC3-Herman-Pleij-Reynard-the-Fox.pdf), [DBNL](https://dbnl.org/tekst/dael009land01_01/dael009land01_01_0003.php), [EBSCO](https://ebsco.com/research-starters/literature-and-writing/reynard-fox-unknown), [Cambridge University Press](https://cambridge.org/core/books/three-political-tales-from-medieval-germany/bear-and-the-honey/9B9EB21D0B363F2B843FD9865427EC85)
- Karataka and Damanaka of the Panchatantra became Kalila and Dimna: into Persian around 570, into Arabic around 750, into Castilian in 1251. [Institute of Ismaili Studies](https://www.iis.ac.uk/scholarly-contributions/kalila-wa-dimna/), [Dawn](https://www.dawn.com/news/1734205), [Wikipedia: Calila e Dimna](https://en.wikipedia.org/wiki/Calila_e_Dimna), [The Met](https://www.metmuseum.org/art/collection/search/453081)
- In Belgium comics are called the ninth art. They have had a museum in Brussels since 1989, in a department store by Horta. The first mural was painted in 1991, and now there are more than fifty. [be.brussels](https://be.brussels/en/leisure-events-sports/cultural-activities/comic-strips), [Atlas Obscura](https://atlasobscura.com/places/comic-strip-route), [Smithsonian](https://www.smithsonianmag.com/travel/comic-book-lovers-guide-brussels-180958173), [The Comics Journal](https://www.tcj.com/the-belgians-who-changed-comics/), [The Low Countries](https://www.the-low-countries.com/article/lucky-luke), [Pipeline Comics](https://www.pipelinecomics.com/beginning-bd-ninth-art/), [Wikiwand](https://www.wikiwand.com/en/articles/Belgian_Centre_for_Comic_Strip_Art), [Wikipedia](https://www.wikipedia.org/wiki/Belgian_comics)
- Ligne claire, the clear line, is Hergé’s way of drawing. [Paul Gravett](https://paulgravett.com/articles/article/herge_the_clearline), [Wikipedia](https://en.wikipedia.org/wiki/Ligne_claire)
- On the way to Tibet, Tintin stops in Delhi and sees the Qutub Minar. [The Delhi Walla](https://www.thedelhiwalla.com/2013/12/13/city-books-tintin-in-delhi-around-town/), [The Tribune](https://www.tribuneindia.com/news/nation/classic-fun-comic-tintin-turns-93-360304)
- Anant Pai, Uncle Pai, began Amar Chitra Katha in 1967. [Amar Chitra Katha](https://www.amarchitrakatha.com/about-us), [Quiz time with Uncle Pai](https://amarchitrakatha.com/history_details/quiz-time-with-uncle-pai), [Teacher Plus](https://www.teacherplus.org/?p=7133), [Wikipedia](https://en.wikipedia.org/wiki/Anant_Pai)
- The Patua of Bengal unroll long painted scrolls and sing them. Many live in Naya. [QAGOMA](https://www.qagoma.qld.gov.au/stories/patachitras-a-form-of-audiovisual-communication), [ThePrint](https://theprint.in/pageturner/excerpt/travelling-storytellers-from-bengal-how-patua-artisans-preserve-oral-histories/1804509), [Outlook Traveller](https://www.outlookindia.com/traveller/ot-getaway-guides/naya-village-painters-village), [Wikipedia](https://en.wikipedia.org/wiki/Patua)

### Two leaping horses

- Bayard, who carried four brothers on one back, was thrown into the Meuse with a millstone round his neck, kicked it to pieces and got away. The split rock at Dinant carries his name. [Wikipedia: Bayard](https://en.wikipedia.org/wiki/Bayard_(legend)), [Wikipedia: The Four Sons of Aymon](https://en.wikipedia.org/wiki/The_Four_Sons_of_Aymon), [Institute of Natural Sciences](https://gsb.naturalsciences.be/wp-content/uploads/2024/09/43_Dinant_Le-Rocher-Bayard_web.pdf), [Discovery UK](https://www.discoveryuk.com/?p=23466337)
- In Dendermonde the Ros Beiaard goes through the town every ten years, with four real brothers on his back. [Canon van Vlaanderen](https://www.canonvanvlaanderen.be/en/events/the-bayard-steed-of-dendermonde/), [VRT](https://www.vrt.be/vrtnws/en/2022/05/30/the-ros-beiaard-back-in-its-stable/), [Wikipedia](https://en.wikipedia.org/wiki/Ros_Beiaard_(Dendermonde))
- Chetak carried Maharana Pratap away from Haldighati in 1576, badly hurt, over one last stream, and died on the other side. A small monument stands there. [Madras Courier](https://madrascourier.com/insight/chetak-a-partner-in-life-death/), [Incredible India: Haldighati](https://incredibleindia.gov.in/en/rajasthan/udaipur/haldighati), [Wikipedia: Chetak](https://en.wikipedia.org/wiki/Chetak), [Wikipedia: Chetak Smarak](https://en.wikipedia.org/wiki/Chetak_Smarak), [Wikipedia: Haldighati](https://en.wikipedia.org/wiki/Haldighati), [facts.museum](https://facts.museum/out2965)

### Paint and doors

- Hubert van Eyck began the Ghent Altarpiece and his brother Jan finished it in 1432. Jan did not invent oil paint, although a print from Antwerp shows him doing it. [The Met](https://www.metmuseum.org/essays/the-ghent-altarpiece), [World History](https://www.worldhistory.org/Ghent_Altarpiece/), [Visit Gent](https://visit.gent.be/en/blog/myth-busting-3-persistent-fallacies-about-ghent-altarpiece), [Museo del Prado](https://www.museodelprado.es/en/the-collection/art-work/color-olivi-invention-of-oil-painting/247169df-2c5b-4a4d-bb9b-fa8dbb4fe252)
- One panel, the Just Judges, was stolen in 1934 and has never been found. Arsène Goedertier told his lawyer which drawer to look in; the answer was not in it. [Visit Gent](https://visit.gent.be/en/disappearance-just-judges-panel), [Artnet](https://news.artnet.com/art-world/the-hunt-missing-panel-ghent-altarpiece-2447194), [Wikipedia](https://en.wikipedia.org/wiki/The_Just_Judges)
- A kaavad is a painted shrine from Rajasthan. Its doors open one after the other while somebody tells the story. [Google Arts & Culture](https://artsandculture.google.com/story/vQURJaBq1nucIQ), [ThePrint](https://theprint.in/pageturner/excerpt/how-portable-kavad-shrines-of-rajasthan-tell-stories-of-gods-epics/2003381), [QAGOMA](https://collection.qagoma.qld.gov.au/page/kaavad-makers)
- Indian painters polished their pictures from the back with a smooth agate. [Asia Society](https://asiasociety.org/node/13216), [Brown University](https://library.brown.edu/cds/minassian/essay_production.html)
- The merchants of Shekhawati had their houses painted all over, with trains, motor cars and flying machines too. [Atlas Obscura](https://atlasobscura.com/articles/exploring-the-painted-mansions-of-the-rajasthani-desert), [Hyperallergic](https://hyperallergic.com/rajasthani-frescoes-shekhawati-region)

### Languages

- Hebban olla vogala: a monk in the south of England wrote it shortly before 1100 to try out his pen. It was found in Oxford in 1932. It’s very old Dutch, but not the oldest there is. [Bodleian Library, the manuscript](https://medieval.bodleian.ox.ac.uk/catalog/manuscript_9959), [Canon van Vlaanderen](https://www.canonvanvlaanderen.be/en/events/hebban-olla-vogala/), [University College London](https://www.ucl.ac.uk/dutchstudies/an/SP_LINKS_UCL_POPUP/SPs_english/language_history/pages/old.html), [Oxford University Research Archive](https://ora.ox.ac.uk/objects/uuid:f6941f58-4598-4fc3-95a6-7ed1f1caa03c), [Neophilologus](https://link.springer.com/article/10.1007/s11061-024-09807-x), [Wikipedia: pen trial](https://en.wikipedia.org/wiki/Probatio_pennae), [Wikipedia](https://en.wikipedia.org/wiki/Hebban_olla_vogala)
- Valmiki saw a hunter shoot one of two birds and spoke the first poem in Sanskrit, so they say. [Sanskrit Documents](https://sanskritdocuments.org/sites/valmikiramayan/baala/sarga2/balasans2.htm), [Amar Chitra Katha](https://www.amarchitrakatha.com/mythologies/valmiki-the-first-poet/), [Wikipedia](https://en.wikipedia.org/wiki/Valmiki)
- Belgium has three official languages: Dutch, French and German. India lists twenty-two in its constitution. [belgium.be](https://www.belgium.be/en/about_belgium/government/communities), [Ministry of External Affairs, India](https://mea.gov.in/Images/pdf1/S8.pdf), [Wikipedia: Eighth Schedule](https://en.wikipedia.org/wiki/Eighth_Schedule_to_the_Constitution_of_India)
- Goesting, an appetite for anything at all, was voted the loveliest word in Dutch in 2004. The drache nationale is the rain that’s said to fall every 21 July, and hardly ever does. [Canon van Vlaanderen](https://www.canonvanvlaanderen.be/en/events/goesting/), [VRT](https://www.vrt.be/vrtnws/nl/2025/07/21/drache-nationale-nationale-feestdag-fabeltje/), [Focus on Belgium](https://focusonbelgium.be/en/culture/cheer-belgicisms)
- Sugar comes from Sanskrit śarkarā, calico from Calicut, duffel from the town of Duffel, bourse from an inn in Bruges. [Etymonline: sugar](https://www.etymonline.com/word/sugar), [Etymonline: calico](https://www.etymonline.com/word/calico), [A Way with Words: duffel](https://waywordradio.org/duffel-bag-fabric/), [National Bank of Belgium: bourse](https://museum.nbb.be/en/node/242)

### Who decides

- Belgium is a federal state of three communities and three regions. [belgium.be, communities](https://www.belgium.be/en/about_belgium/government/communities), [belgium.be, how it became one](https://www.belgium.be/en/about_belgium/country/history/belgium_from_1830/formation_federal_state), [business.belgium.be](https://business.belgium.be/en/investing_in_belgium/about_belgium/structure_belgian_state)
- India is a union of 28 states and 8 union territories. [Embassy of India, Budapest](https://www.eoibudapest.gov.in/page/politics)
- Voting in national elections has been a duty in Belgium since 1893. [The Brussels Times](https://brusselstimes.com/946153/why-does-belgium-have-compulsory-voting-and-what-if-it-was-abolished), [Wikipedia](https://en.wikipedia.org/wiki/Elections_in_Belgium)
- In the Gir forest a polling station is set up for one single voter. [Al Jazeera](https://www.aljazeera.com/gallery/2024/5/8/an-election-booth-inside-a-forest-in-india-for-just-one-voter), [Quartz](https://qz.com/india/1607559/how-the-lone-voter-in-indias-gir-forest-casts-his-ballot), [Gulf News](https://gulfnews.com/world/asia/india/lone-indian-voter-casts-ballot-in-special-booth-in-gujarats-gir-forest-1.102513557), [AFP](https://news.yahoo.com/indian-officials-travel-deep-jungle-allow-one-temple-160520909.html)
- At Uttaramerur, around 920, the rules for choosing a village council were carved into a wall: names on palm leaves, drawn from a pot. [The Hindu](https://www.pressreader.com/india/the-hindu-erode-9WW6/20240414/282140706416667), [inkl](https://www.inkl.com/news/chola-inscriptions-detail-qualifications-for-civic-officials), [Vajiram & Ravi](https://vajiramandravi.com/current-affairs/uttaramerur-inscription/), [Bharat Notes](https://bharatnotes.com/resources/key-terms/uttaramerur-inscription--02-chola-south-indian-powers/), [Wikipedia](https://en.wikipedia.org/wiki/Uttaramerur)
- In 1356 Joanna of Brabant had to sign a charter of promises before the towns would accept her: the Joyous Entry. [Wikipedia: Joyous Entry of 1356](https://en.wikipedia.org/wiki/Joyous_Entry_of_1356), [Wikipedia: Joyous entry](https://en.wikipedia.org/wiki/Joyous_entry), [Wikipedia: Joanna](https://en.wikipedia.org/wiki/Joanna,_Duchess_of_Brabant)
- L’union fait la force, unity makes strength, is the motto of Belgium. एकता में बल है says the same, in the story of the bundle of sticks. [belgium.be](https://www.belgium.be/en/about_belgium/country/belgium_in_nutshell/symbols/coats_of_arms), [Library of Congress: the bundle of sticks](https://read.gov/aesop/040.html), [Wikipedia](https://en.wikipedia.org/wiki/The_Old_Man_and_his_Sons)
- A lion for Flanders, a rooster for Wallonia, an iris for Brussels. [Wikipedia: Symbols of Belgium](https://en.wikipedia.org/wiki/Symbols_of_Belgium), [Wikipedia: Flag of Wallonia](https://en.wikipedia.org/wiki/Flag_of_Wallonia), [Flags of the World](https://crwflags.com/fotw/flags/be-wal.html), [Flags of the World: the national flag](https://crwflags.com/FotW/flags/be.html)

### Chocolate, chips and milk

- Jean Neuhaus’ grandfather covered pharmacy medicine with chocolate in Brussels from 1857. In 1912 the grandson filled the chocolate shell with something nicer: the praline. Louise Agostini’s box for it, the ballotin, followed in 1915. [Neuhaus](https://www.neuhauschocolates.com/en_GB/about-neuhaus/), [Neuhaus: the ballotin](https://www.neuhauschocolates.com/en_US/neuhaus-ballotin/ballotin.html), [Focus on Belgium](https://focusonbelgium.be/en/Do%20you%20know%20these%20Belgians/jean-neuhaus-junior), [A plaque in Brussels](https://www.hmdb.org/m.asp?m=265464), [Wikipedia: Ballotin](https://en.wikipedia.org/wiki/Ballotin), [Wikipedia: Neuhaus](https://en.wikipedia.org/wiki/Neuhaus_(chocolatier))
- The Parsis tell how their priest put sugar into the king’s full bowl of milk. It is a story people tell, not a page in a chronicle. [Encyclopædia Iranica](https://iranicaonline.org/articles/parsi-communities-i-early-history), [Wikipedia: Jadi Rana](https://en.wikipedia.org/wiki/Jadi_Rana)
- Belgian frites are fried twice and handed over in a paper cone. [VOA](https://learningenglish.voanews.com/a/are-fried-potatoes-a-cultural-treasure-unesco-belgian-fried-potatoes-fritkot/2589460.html), [The Brussels Times](https://www.brusselstimes.com/art-culture/1722845/how-belgium-built-a-culture-around-chips/)
- Brussels waffles are light and square. Liège waffles are small, heavy and full of sugar pearls. [Focus on Belgium](https://focusonbelgium.be/en/node/3928), [The Brussels Times](https://www.brusselstimes.com/belgium-unlocked/1130732/belgiums-dividing-line-brussels-versus-liege-waffles), [Wikipedia](https://en.wikipedia.org/wiki/Li%C3%A8ge_waffle)
- Speculoos, a thin biscuit that tastes of cinnamon, used to be baked for Saint Nicholas. [The Brussels Times](https://www.brusselstimes.com/belgium/851180/the-story-of-speculoos-the-belgian-biscuit-that-united-a-nation/), [Wikipedia](https://en.wikipedia.org/wiki/Speculoos)

### Numbers and beginnings

- Georges Lemaître, a priest from Charleroi, wrote in 1931 that the universe began as a single atom. Einstein did not like it at first. In June 1966 a friend brought him the news that its first light had been found. [MacTutor](https://mathshistory.st-andrews.ac.uk/Biographies/Lemaitre/), [UCLouvain](https://archives.uclouvain.be/exhibits/show/georges-lemaitre-en/beginning-or-creation/the-influence-of-savants), [Vatican Observatory](https://www.vaticanobservatory.org/?p=179014), [MIT Technology Review](https://www.technologyreview.com/2009/08/18/265695/before-the-big-bang-2/), [American Physical Society](https://www.aps.org/apsnews/2026/05/lemaitre-proposes-universe-beginning), [American Museum of Natural History](https://www.amnh.org/learn-teach/curriculum-collections/cosmic-horizons-book/georges-lemaitre-big-bang), [Jean-Pierre Luminet](https://www.physics.umd.edu/grt/taj/675e/Luminet_on_Lemaitre_The_Beginning.pdf), [arXiv 1105.6271](https://www.arxiv.org/pdf/1105.6271), [Springer](https://link.springer.com/doi/10.1007/s10714-013-1547-4)
- Since 2018 the law of the growing universe has been called the Hubble–Lemaître law. [International Astronomical Union](https://iau.org/news/pressreleases/detail/iau1812)
- That it grows faster and faster was found in 1998. [arXiv 2203.16443](https://arxiv.org/pdf/2203.16443), [Wikipedia: Cosmological constant](https://en.wikipedia.org/wiki/Cosmological_constant)
- Rig Veda 10.129, the hymn of creation, ends by asking whether even the one who looks down from the highest heaven knows how it began. [Wisdom Library](https://www.wisdomlib.org/hinduism/book/rig-veda-english-translation/d/doc840084.html), [Sanskrit Documents](https://sanskritdocuments.org/doc_veda/naasadiiya.html), [Wikipedia](https://www.wikipedia.org/wiki/Nasadiya_Sukta)
- Brahmagupta wrote rules for zero in 628. Simon Stevin of Bruges taught Europe to calculate with decimals in 1585, and his wreath of spheres of 1586 shows that nothing turns by itself. [MacTutor: Brahmagupta](https://mathshistory.st-andrews.ac.uk/Biographies/Brahmagupta/), [Wikipedia: Brahmagupta](https://en.wikipedia.org/wiki/Brahmagupta), [MacTutor: Stevin](https://mathshistory.st-andrews.ac.uk/Biographies/Stevin/), [Wikipedia: De Thiende](https://en.wikipedia.org/wiki/De_Thiende), [Linda Hall Library](https://www.lindahall.org/about/news/scientist-of-the-day/simon-stevin/)
- C. V. Raman saw his effect on 28 February 1928. The day is National Science Day in India. [National Council of Science Museums](https://ncsm.gov.in/resources/blog/28th-february-national-science-day-in-india), [Wikipedia](https://www.wikipedia.org/wiki/National_Science_Day)

### Music, puppets and feasts

- Adolphe Sax was born in Dinant in 1814 and named his horn after himself. [Smithsonian](https://www.smithsonianmag.com/smart-news/first-saxophone-made-of-wood-180962541/), [Wikipedia](https://en.wikipedia.org/wiki/Adolphe_Sax)
- A sitar has strings nobody plucks. They sound because the others do. [The Met](https://www.metmuseum.org/it/essays/musical-instruments-of-the-indian-subcontinent), [Wikipedia](https://en.wikipedia.org/wiki/Sympathetic_string)
- The puppets of Toone in Brussels hang on an iron rod. Woltje is their little hero. [Toone](https://toone.be/en/historique.php), [urban.brussels](https://urban.brussels/en/articles/brussels-rod-puppets-tradition-inscribed-on-the-unesco-list), [UNIMA](https://wepa.unima.org/en/?p=841), [Wikipedia](https://en.wikipedia.org/wiki/Royal_Theatre_Toone)
- Kathputli are the string puppets of Rajasthan. [Incredible India](https://www.incredibleindia.gov.in/en/rajasthan/kathputlis-of-rajasthan), [UNIMA](https://wepa.unima.org/en/?p=3094), [Wikipedia](https://en.wikipedia.org/wiki/Kathputli_(puppetry))
- The Gilles of Binche throw oranges on Shrove Tuesday. Catching one is lucky, throwing it back is rude. [UNESCO](https://ich.unesco.org/en/RL/carnival-of-binche-00033), [Wikipedia](https://en.wikipedia.org/wiki/Carnival_of_Binche)
- Belgium won the men’s Hockey World Cup in Bhubaneswar in 2018. [Dawn](https://www.dawn.com/news/1451774/belgium-edge-out-netherlands-3-2-to-lift-maiden-hockey-world-cup-title), [Wikipedia](https://en.wikipedia.org/wiki/2018_Men%27s_Hockey_World_Cup)

### Journeys and remembrance

- Sailors on the way to India hung bells on their ships to keep the whales away. So says the verse under the print. [Smithsonian](https://si.edu/es/object/three-ships-surrounded-monsters:chndm_1938-88-8408), [Helmink](https://helmink.com/print/19010/stradanus-nauta)
- From 1722 to 1731 ships from Ostend traded at Banquibazar in Bengal and at Covelong, south of Chennai. [Banglapedia](https://en.banglapedia.org/index.php/Ostend_Company), [Wikipedia](https://en.wikipedia.org/wiki/Ostend_Company)
- Europe’s diamonds came from India once, and Bruges and Antwerp learned to cut them. Today most are cut in Surat, and some four hundred Indian families trade them in Antwerp. [AWDC](https://awdc.be/en/node/361), [The Conversation](https://theconversation.com/the-rise-and-rise-of-belgiums-indian-diamond-dynasties-32332), [Quartz](https://qz.com/india/459422/how-indian-families-took-over-the-antwerp-diamond-trade-from-orthodox-jews), [Wikipedia: Lodewyk van Bercken](https://en.wikipedia.org/wiki/Lodewyk_van_Bercken)
- Indian soldiers fought at Ypres in 1914. Khudadad Khan won the Victoria Cross there. More than four hundred Indian names are on the Menin Gate. [gov.uk](https://www.gov.uk/government/case-studies/ww1-pakistani-vc-recipient-khudadad-khan), [Embassy of India, Brussels](https://indianembassybrussels.gov.in/pdf/Indian_Army_Ypres.pdf), [Wikipedia](https://en.wikipedia.org/wiki/Menin_Gate)
- The Last Post has been played at the Menin Gate since 1928, every evening at eight. [Last Post Association](https://lastpost.be/), [Commonwealth War Graves Commission](https://www.cwgc.org/find-a-cemetery/cemetery/91800), [CWGC, the history](https://admin.cwgc.org/our-work/blog/the-history-of-the-last-post/), [HistoryNet](https://historynet.com/hallowed-ground-menin-gate-ypres-belgium/)
- The marigold stands beside the poppy in India’s remembrance. [United Service Institution of India](https://www.usiofindia.org/cmhcs/india_remembers.html)

### Houses, old and new

- Saint Michael stands on the tower of Brussels Town Hall, more than ninety metres up. [visit.brussels](https://visit.brussels/en/place/Brussels-Town-Hall), [Wikipedia](https://en.wikipedia.org/wiki/Brussels_Town_Hall)
- The Hawa Mahal in Jaipur has 953 small windows. The women of the court could watch the street through them unseen. [Incredible India](https://www.incredibleindia.gov.in/en/rajasthan/jaipur/hawa-mahal), [Wikipedia](https://en.wikipedia.org/wiki/Hawa_Mahal)
- Victor Horta built the Hôtel Tassel in Brussels in 1893, often called the first Art Nouveau house, with a glass roof over the stairs. [UNESCO](https://whc.unesco.org/en/list/1005/-003), [Focus on Belgium](https://focusonbelgium.be/en/culture/hotel-tassel-first-art-nouveau-house)
- Seventeen buildings by Le Corbusier went on the World Heritage List as one in 2016. A painter’s house in Antwerp and the Capitol of Chandigarh are both among them. [UNESCO](https://whc.unesco.org/en/news/1528), [Ministry of Culture, India](https://www.indiaculture.gov.in/node/28978), [Dezeen](https://www.dezeen.com/?p=938539)
- The Embassy of Belgium in New Delhi was built by Satish Gujral, a painter, between 1980 and 1983, in brick. [World Architecture](https://worldarchitecture.org/article-links/efzpe/a-brick-sculpture-to-work-in-satish-gujraldesigned-embassy-of-belgium-new-delhi.html), [Wikipedia](https://en.wikipedia.org/wiki/Embassy_of_Belgium,_New_Delhi)
- Brabo threw the hand of a giant into the river, and Antwerp has a fountain of it. [Wikipedia](https://en.wikipedia.org/wiki/Brabo_Fountain)

### The two countries today

- India and Belgium have had diplomatic relations since September 1947; the eightieth year is 2027. [Ministry of External Affairs, India](https://www.mea.gov.in/Portal/ForeignRelation/India-Belgium.pdf)
- On 16 December 2026 the two countries called it a strategic partnership. [Press Information Bureau, India](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2350578&reg=48&lang=2), [ANI](https://www.aninews.in/news/world/europe/india-belgium-announce-eight-key-outcomes-elevate-ties-to-strategic-partnership-during-pm-modis-visit20261217012250/)
- A bust of Tagore stands in Leuven. [Embassy of India, Brussels](https://indianembassybrussels.gov.in/rtmemorial.php)
- Brussels and New Delhi are about 6,400 kilometres apart, as a bird flies. (own sum)

### The competitions and their flowers

- A painted bouquet often has flowers of different seasons in it. Jan Brueghel’s letters to Cardinal Borromeo say that he painted his from life, and that the good flowers were only out from April to August. [Nationalmuseum, Stockholm](https://collection.nationalmuseum.se/en/collection/item/18102/), [Ambrosiana, Milan](https://ambrosiana.it/en/?p=2802)
- Striped tulips were the most prized of all. A virus made the stripes, which nobody knew then. [National Gallery](https://www.nationalgallery.org.uk/exhibitions/past/dutch-flowers/dutch-flower-painting-in-detail), [Encyclopaedia Romana](https://penelope.uchicago.edu/encyclopaedia_Romana/aconite/broken.html)
- In the Arnolfini Portrait of 1434 a round mirror on the wall shows the room again, with two people coming in. [National Gallery](https://www.nationalgallery.org.uk/paintings/jan-van-eyck-the-arnolfini-portrait)
- Tapestries from the southern Netherlands with a ground full of small flowers are called mille-fleurs, a thousand flowers. [The Met](https://www.metmuseum.org/en/essays/european-tapestry-production-and-patronage-1400-1600), [LibreTexts](https://human.libretexts.org/Bookshelves/Art/Art_History_and_Theory/Art_History_(Boundless)/20%3A_The_Northern_Renaissance/20.06%3A_Textiles_of_the_Northern_Renaissance)
- Phulkari means flower work. [Textile Research Centre, Leiden](https://trc-leiden.nl/trc-needles/regional-traditions/indian-subcontinent/phulkari), [Philadelphia Museum of Art](https://philamuseum.org/collection/curated/phulkari), [Ministry of Textiles, India](https://handicrafts.gov.in/crafts/All_Crafts/Craft_Categories/Textile/Embroidery/Phulkari/Phulkariwebpage.html)
- The carnation, or clove pink, was put in wine and ale for its spice. [University of Washington](https://depts.washington.edu/hortlib/keyword/dianthus/), [Wikipedia](https://www.wikipedia.org/wiki/Carnation)
- Daisy comes from day’s eye, because the flower opens in the morning. [Etymonline](https://www.etymonline.com/word/Daisy), [Merriam-Webster](https://merriam-webster.com/dictionary/daisy)
- The yellow iris of the marshes is the sign of Brussels. [Wikipedia](https://en.wikipedia.org/wiki/Flag_of_the_Brussels-Capital_Region), [VRT](https://www.vrt.be/vrtnws/nl/2024/01/18/big-city-waarom-is-de-iris-het-symbool-van-brussel/)

### The yard, and what happens in it

- Indigo means “from India”. The Greeks called the dye indikon. [Merriam-Webster](https://www.merriam-webster.com/dictionary/indigo), [Wiktionary](https://en.wiktionary.org/wiki/indigo)
- The Belgian flag has its colours from the arms of Brabant: a golden lion on black, with red claws and a red tongue. [The Brussels Times](https://www.brusselstimes.com/belgium/1669908/how-belgium-got-its-flag-and-why-the-colours-are-black-yellow-and-red/), [Wikipedia](https://en.wikipedia.org/wiki/Belgian_lion), [Flags of the World](https://crwflags.com/FotW/Flags/be.html)
- A town put up a belfry when it had won the right to run its own affairs. [UNESCO](https://whc.unesco.org/en/list/943), [Wikipedia](https://en.wikipedia.org/wiki/Belfries_of_Belgium_and_France)
- In the Mahabharata a crane guards a lake, and nobody may drink before answering his questions. [The Mahabharata, book 3, chapter 310](https://sacred-texts.com/hin/m03/m03310.htm), [and 311](https://www.ibiblio.org/sripedia/ebooks/mb/m03/m03311.htm), [Wikipedia](https://en.wikipedia.org/wiki/Yaksha_Prashna)
- Grey cranes cross Belgium by the thousand when they migrate. Common cranes, which are the same kind, spend the winter in Gujarat and Rajasthan. [BirdLife International](https://birdlife.org/news/2021/07/14/cuteness-alert-first-crane-chicks-are-born-belgium), [VRT](https://www.vrt.be/vrtnws/nl/2023/02/25/kraanvogels-over-ons-land/), [Deccan Herald](https://www.deccanherald.com/science/common-crane-s-continental-migration-geo-tagged-tracked-902449.html), [Down To Earth](https://www.downtoearth.org.in/wildlife-biodiversity/this-crane-flew-4-800-kilometres-in-15-days-to-reach-gujarat-on-world-migratory-bird-day-73789)
- The sarus crane is the tallest bird that flies. It lives in India all year. [Guinness World Records](https://guinnessworldrecords.com/world-records/70899-tallest-flying-bird), [Wikipedia](https://en.wikipedia.org/wiki/Sarus_crane)
- At a mushaira the candle goes to the poet whose turn it is. [Rekhta](https://blog.rekhta.org/revisiting-the-royal-recitals/), [The Delhi Walla](https://www.thedelhiwalla.com/2015/12/26/delhis-bandaged-heart-living-poets-society-ghalib-academy/)
- In the contests of the old poets’ guilds of Flanders and Brabant everybody was given the same last line. [DBNL, on the refrain](https://www.dbnl.org/tekst/elsl002refr01_01/elsl002refr01_01_0011.php), [DBNL, on Anthonis de Roovere’s time](https://www.dbnl.org/tekst/hout001verz01_01/hout001verz01_01_0005.php)
- A saxophone is a horn of brass with a reed in its mouthpiece. Ours was built in the workshop of Adolphe Sax. [The Met](https://www.metmuseum.org/art/collection/search/503909), [Wikipedia](https://en.wikipedia.org/wiki/Saxophone)
- Sa, re, ga, pa and dha make Raga Bhupali. In Europe the same five notes are called the pentatonic scale. [Raga Junglism](https://ragajunglism.org/ragas/bhupali/), [Wikipedia](https://en.wikipedia.org/wiki/Bhoopali)
- The rooster on the flag of Wallonia has one foot in the air. [Wikipedia](https://en.wikipedia.org/wiki/Flag_of_Wallonia), [Flags of the World](https://crwflags.com/fotw/flags/be-wal.html)
- A rooster says kukeleku in Dutch, cocorico in French, kikeriki in German and कुकड़ू कूँ in Hindi. [Omniglot](https://www.omniglot.com/language/animalsounds/cockerel.htm), [Learn Dutch](https://www.learndutch.org/?p=184402), [Rekhta Dictionary](https://www.rekhtadictionary.com/meaning-of-kukduunkuun)
- King Janaka offers a thousand cows, with gold on their horns, to the wisest person in the room. [Brihadaranyaka Upanishad 3.1](https://www.wisdomlib.org/hinduism/book/the-brihadaranyaka-upanishad/d/doc118302.html), [Wikipedia](https://en.wikipedia.org/wiki/Yajnavalkya)
- In 1561 the poets’ guilds of Brabant met in Antwerp for a contest called the Landjuweel. The prizes were silver. [Wikipedia](https://en.wikipedia.org/wiki/Landjuweel), [DBNL](https://dbnl.org/tekst/laan005lett01_01/laan005lett01_01_8291.php), [Historians of Netherlandish Art](https://hnanews.org/hnar/reviews/als-een-spiegel-vrede-kennis-en-gemeenschap-op-het-antwerpse-landjuweel-van-1561-middeleeuwse-studies-en-bronnen-cxxxii/)

### The quilt

- Shawls from Kullu have bright borders of straight-edged shapes. [Government of Himachal Pradesh](https://himcoste.hp.gov.in/Patent%20Information%20Centre/Pdf/gi%20brochure1.pdf)
- In chikan from Lucknow small holes are made by pushing the threads of the cloth apart. [AIACA](https://www.aiacaonline.org/craftkatha-pop-up/chikankari), [MAP Academy](https://mapacademy.io/?p=3199)
- In Assam a gamosa is given to somebody you respect. [Wikipedia](https://en.wikipedia.org/wiki/Gamosa), [Indian Journal of Traditional Knowledge](https://or.niscpr.res.in/index.php/IJTK/article/download/16417/3901/66939)
- The steps on moirang phee from Manipur are said to be the teeth of Pakhangba, the python god. [Wikipedia](https://en.wikipedia.org/wiki/Moirang_phee), [National Portal of India](https://www.india.gov.in/explore-india/odop/details/moirang-phee)
- Bandhani: the dots are knots, tied by hand before the cloth goes into the dye. Jamnagar is known for it. [Incredible India](https://www.incredibleindia.gov.in/en/gujarat/dwarka/jamnagari-bandhani), [Wikipedia](https://en.wikipedia.org/wiki/Bandhani)
- Banarasi brocade is silk with gold thread woven in. [Varanasi district](https://varanasi.nic.in/district-produce/banarasi-saree/), [Ministry of Culture, India](https://indianculture.gov.in/node/2761322)
- The Toda of the Nilgiris embroider in red and black on white, counting the threads. [Wikipedia](https://en.wikipedia.org/wiki/Toda_Embroidery), [AIACA](https://www.aiacaonline.org/craftkatha-pop-up/toda)
- In Pochampally and Sambalpur the yarn is dyed before it is woven. [Ministry of Rural Tourism](https://rural.tourism.gov.in/Pochampally.html), [Wikipedia](https://en.wikipedia.org/wiki/Pochampally_sari), [Ministry of Culture, India](https://indianculture.gov.in/node/2761439), [Sahapedia](https://www.sahapedia.org/the-sambalpuri-ikat-of-odisha-history-symbolism-and-contemporary-trends)
- The Kunbi sari of Goa is red and checked. [Global InCH](https://www.globalinch.org/craft/the-kunbu-saris-of-goa/), [ThePrint](https://theprint.in/feature/goa-kunbi-saree-is-making-a-comeback-in-defunct-schools-turned-factories/2172575)
- Kasuti from Karnataka shows temple towers and elephants. [Ministry of Culture, India](https://indianculture.gov.in/node/2790516), [Incredible India](https://www.incredibleindia.gov.in/en/karnataka/kasuti-embroidery)
- Kasavu from Kerala is plain cotton with a border of gold. [Ministry of Culture, India](https://indianculture.gov.in/node/2790515)
- In a Kanchipuram sari the border is woven by itself and then locked on. [Kancheepuram district](https://kancheepuram.nic.in/about-district/gi-tag-product-kancheevaram-silks-and-sarees/), [Wikipedia](https://en.wikipedia.org/wiki/Kanchipuram_silk_sari)

### The pictures and the letters

- Jan Jonston’s plates are not signed; they go back to the workshop of Matthäus Merian. [Forum Rare Books](https://www.forumrarebooks.com/item/jonston_johannes_matthias_graus_translator__naeukeurige_beschryving_van_de_natuur_der_vier_voetige_dieren_.html?c=RECENT), [University of Warsaw Library](https://urus.uw.edu.pl/design/31650)
- The elephant hunt belongs to the Venationes of Stradanus. [Cooper Hewitt](https://collection.cooperhewitt.org/objects/18392001/people), [Smithsonian](https://si.edu/object/fight-between-elephants-and-snakes-plate-2-venationes-ferarum-avium-piscium-series:chndm_1952-37-4), [Te Papa](https://collections.tepapa.govt.nz/object/577012)
- Allart van Everdingen’s Reynard etchings. [The Met](https://www.metmuseum.org/art/collection/search/429576)
- Dresser’s book on the rollers, with plates by Keulemans. [Biodiversity Heritage Library](https://biodiversitylibrary.org/bibliography/148889), [Trillium](https://trilliumrareprints.com/products/dresser-keulemans-rollers)
- EB Garamond, after the specimen that Konrad Berner printed in Frankfurt in 1592: roman by Claude Garamont, italic by Robert Granjon. Christoffel Plantin bought many of Garamont’s punches; they are in the Plantin-Moretus Museum in Antwerp. [Wikipedia, the typeface](https://en.wikipedia.org/wiki/EB_Garamond), [Wikipedia, Garamont](https://en.wikipedia.org/wiki/Claude_Garamond), [The specimen of 1592, RIT](https://digitalcollections.rit.edu/luna/servlet/detail/RIT~1~1~822~6489:Konrad-Berner--specimen-characterum), [Samples by the makers](https://ctan.csail.mit.edu/fonts/ebgaramond/doc/ebgaramond-samples.pdf)
- The two cranes on the start page. [Dubois, Oiseaux de la Belgique](https://www.biodiversitylibrary.org/item/188549), [Blaauw, Monograph of the Cranes](https://www.biodiversitylibrary.org/item/250299)
- Tiro Devanagari Hindi. [Tiro Typeworks](https://www.tiro.com/fonts/tiro-devanagari-hindi), [Google Design](https://design.google/library/the-modern-tiro-indic-collection-font)
- The royal arms on Wikimedia Commons, drawn by Sodacan, are CC BY-SA 4.0. [Copy of the Commons page](https://download.osmand.net/wiki/File:Coat_of_Arms_of_the_King_of_the_Belgians.svg)

### Looked for and not confirmed, so not on the pages

- That the Joyous Entry gave people the right to refuse obedience, and that it was signed in Leuven.
- That a small boy drew the palm leaves at Uttaramerur.
- Stevin’s motto “wonder en is gheen wonder” in connection with the wreath of spheres, and the dedication of De Thiende.
- A lecture by Tagore in Brussels in 1920.
- That the police file on the Just Judges is still open.
- That Bayard can still be heard neighing (one blog says so; the page only says that some people believe he is still out there).
- An Indian costume for Manneken Pis.
- What the Qissa-i Sanjan says about milk and sugar: the bowl is told as a story, nothing more.
- The official status of the marigold as India’s flower of remembrance: it is disputed, so the pages only say that it stands beside the poppy.
- How trains in Belgium announce the stations by language area.
- The exact author of the drawing of the royal arms that is on the pages now (see above).

### Keep away from

- The giants of Ath: UNESCO took the procession off its list in 2022.
- Drawings of Tintin, the Smurfs or paintings by Magritte. Naming them is fine, copying them is not.
- Le Corbusier’s Open Hand as a drawing.
- The State Emblem or the flag of India, and the royal arms on a seal.
- A number of parliaments in Belgium. It depends on how one counts.
- Shyam Narayan Pandey’s poem on Chetak: it is still protected.
- Beer.
<!--/be:sources-->
