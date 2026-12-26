/* The Curiosity Exchange: everything about the programme that is a decision, in one file.
   The pages, the vase (cart) and functions/api/exchange-order.js all read it, so a price is only ever written here.

   status  'proposal'  the whole route can be walked, payment included, but it is a rehearsal: nothing is sent, nothing is charged
           'open'      real registrations. The server also needs EXCHANGE_OPEN=yes and the Razorpay keys, so nobody can open it by accident
           'closed'    you can look, but not enter
   Fees, class ranges and briefs are Inspire Talent Hub's draft. Dates and prizes are left open until the Embassy has agreed them. */
export const PROGRAMME = {
  name: 'The Curiosity Exchange', status: 'proposal', closes: null, fee: 500, schoolFrom: 15, schoolOff: 40, most: 99, codes: {}, classes: [6, 12], mail: 'info@inspiretalenthub.in'
};

/* ---- the season: the six competitions the start page opens with, each on its own cloth ----
   A first draft by Inspire Talent Hub. Whatever hasn't been agreed yet is null, and the page then says "to be announced" by itself:
   pool     the prize pool, for instance '₹5 lakh'
   opens, closes, results   dates in words, for instance '1 March 2027'
   After a change: python3 tools/site/belgium.py */
export const SEASON = {pool: null, opens: null, closes: null, results: null};

/* say: what it is about · facts: who, how much, what · the rest is for the small thing you can try on the cloth */
export const SIX = [
  {id: 'policy', name: 'Policy paper', title: 'Write a policy', say: 'Belgian towns put up a belfry when they had won the right to run their own affairs. Build an idea the same way: four storeys, each one resting on the one below.',
    facts: ['Alone or in a pair', 'Up to 1,200 words', 'About your school, your town or your country'],
    floors: ['What’s wrong', 'How you know', 'What you’d change', 'What it costs, and who pays'], ask: 'Pick a question and watch one go up', note: 'Three examples, all made up.',
    tries: [
      {q: 'Should street signs speak three languages?', a: ['New arrivals can’t read the signs at the bus stand.', 'We asked sixty people at one stop. Twenty-three had got lost that week.', 'Every name in three scripts, and a picture beside it.', 'A tin of paint a sign. The ward buys it, the school paints.']},
      {q: 'Who looks after the lake?', a: ['It smells, and nobody has swum in it for years.', 'Three drains run into it. We photographed them all.', 'One bed of reeds to clean the water, one class to test it every month.', 'The town pays for the reeds. The testing is homework.']},
      {q: 'Should school start later?', a: ['Half of Class 9 is asleep until ten.', 'We counted yawns for two weeks. Mondays won.', 'Start at nine, finish half an hour later.', 'Nothing, once the bus drivers agree. We asked. They’re tired too.']}]},
  {id: 'quiz', name: 'History quiz', title: 'The history quiz', say: 'In the Mahabharata a crane guards a lake, and nobody may drink before answering his questions. Ours has a Belgian cousin now, and they’ve been reading up on each other’s countries.',
    facts: ['One big history quiz: India, Belgium and all that lies between', 'Quick quizzes all season long: science, food, sport, maps, music', 'Alone or in a team of up to three'],
    ask: 'Go on, answer him', note: '',
    tries: [
      {q: 'In 1580 the emperor Akbar was given a Bible printed in Antwerp. How many languages stood side by side in it?', o: ['Two', 'Three', 'Five'], r: 2, say: 'Five. Christoffel Plantin fitted them all on the same page.'},
      {q: 'Around 1722 a small Belgian seaside town traded from two posts in India. Which town?', o: ['Bruges', 'Ostend', 'Ghent'], r: 1, say: 'Ostend. Nine years later it was over. The bigger neighbours saw to that.'},
      {q: 'Whoever designed Belgium’s embassy in New Delhi had no degree in architecture. What was he?', o: ['A painter', 'A pilot', 'A poet'], r: 0, say: 'A painter. Satish Gujral built it all in brick, round a garden.'},
      {q: 'Where did Belgium’s men become hockey world champions for the first time?', o: ['Brussels', 'Bhubaneswar', 'Barcelona'], r: 1, say: 'Bhubaneswar, on 16 December 2018, after a shoot-out.'}]},
  {id: 'poetry', name: 'Poetry', title: 'We give you the last line', say: 'At a mushaira the candle goes to the poet whose turn it is. In the old poets’ guilds of Flanders everybody was handed the same last line. We’ve borrowed both.',
    facts: ['One poem of up to thirty lines', 'In English, Hindi or your own language, with a translation', 'It ends on the line we give you'],
    line: 'and the river kept the colour of the cloth', ask: 'What comes just before it?', note: 'The flame likes it when you write.'},
  {id: 'music', name: 'Song and band', title: 'A song, an instrument, a whole band', say: 'Adolphe Sax of Dinant put a reed on a brass horn, and out came a voice nobody had heard before. Bring yours.',
    facts: ['Alone, or a band of up to six', 'One recording of up to four minutes. A phone will do', 'Your own song, or a traditional one your way'],
    notes: [['Sa', 0], ['Re', 2], ['Ga', 4], ['Pa', 7], ['Dha', 9]], ask: 'Tap the flowers', note: 'Five notes. In India they make Raga Bhupali, in Europe the pentatonic scale. Any order works.'},
  {id: 'comic', name: 'Comic', title: 'A comic on one page', say: 'Belgium calls comics the ninth art and paints them on its houses. In Bengal the patuas unroll a story and sing it, picture by picture. You get one page.',
    facts: ['Alone or in a pair', 'By hand or on a screen', 'One panel has to manage without words'],
    talk: ['Do you have waffles?', 'We have jalebis.'], ask: 'The last bubble is empty', note: 'Click on it and finish the comic. It stays on your screen.'},
  {id: 'speaking', name: 'Speaking', title: 'Three minutes, your own voice', say: 'The rooster on the flag of Wallonia already has one foot in the air. In Belgium he crows in three languages, in India in many more. Your turn.',
    facts: ['A speech, a story or one side of a debate', 'Filmed on a phone, in one go', 'In English or Hindi'],
    crow: [['nl', 'kukeleku'], ['fr', 'cocorico'], ['de', 'kikeriki'], ['hi', 'कुकड़ू कूँ']], ask: 'Practise now, one minute', note: 'Nobody hears you but the rooster.',
    topics: ['The best thing about being late', 'Lunch is a subject and should be marked', 'If rivers could vote', 'A word my language has and yours needs', 'The bravest thing a quiet person can do', 'Why my street deserves a museum', 'In praise of the last bench', 'What the moon thinks of us']}
];

export const HOUSES = {
  paint: {name: 'Paint', also: [['nl', 'Verf'], ['fr', 'Peinture'], ['hi', 'रंग']]},
  thread: {name: 'Thread', also: [['nl', 'Draad'], ['fr', 'Fil'], ['hi', 'धागा']]},
  ink: {name: 'Ink', also: [['nl', 'Inkt'], ['fr', 'Encre'], ['hi', 'स्याही']]},
  tongues: {name: 'Tongues', also: [['nl', 'Taal'], ['fr', 'Langue'], ['hi', 'भाषा']]},
  stage: {name: 'Stage', also: [['nl', 'Podium'], ['fr', 'Scène'], ['hi', 'मंच']]},
  table: {name: 'Table', also: [['nl', 'Tafel'], ['fr', 'Table'], ['hi', 'रसोई']]},
  light: {name: 'Light', also: [['nl', 'Licht'], ['fr', 'Lumière'], ['hi', 'रोशनी']]}
};

/* id, flower (art/cut/f-*.webp), team size [least, most], what it asks, and how it is marked (always 100) */
export const COMPETITIONS = [
  {id: 'impossible-bouquet', no: 1, house: 'paint', flower: 'tulip', name: 'The Impossible Bouquet', line: 'Paint one vase of flowers that could never stand together.', size: [1, 1], lo: 6,
    twin: 'Flemish painters put spring tulips and summer roses in one vase. No garden ever managed that. Jan Brueghel of Antwerp painted his from life, so every flower had to come out first.',
    make: 'One vase. At least two flowers that grow in India, two that grow in Belgium, and one that grows only in your head. Any paint, ink or pencil, on paper.', hand: 'A photo or scan of the picture, and three lines on the flower you invented.', why: 'Striped tulips like this one were the painters’ favourites.',
    marks: [['The picture as a whole', 35], ['Flowers that have really been looked at', 25], ['The invented one', 25], ['Three lines', 15]]},
  {id: 'no-bigger-than-your-hand', no: 2, house: 'paint', flower: 'violet', name: 'No Bigger Than Your Hand', line: 'A whole world on a sheet the size of a postcard.', size: [1, 1], lo: 6,
    twin: 'Jan van Eyck of Bruges painted a little round mirror, and in it the whole room again, from behind. Miniature painters in India fitted a monsoon on a page.',
    make: 'A picture on a sheet of 10 by 15 centimetres, with at least one thing in it that nobody notices until they come close.', hand: 'A photo of the picture with your hand beside it, and a close-up of the thing we’d have missed.', why: 'The violet is the smallest flower here, and the easiest to miss.',
    marks: [['A world that holds together', 35], ['Care in the small things', 30], ['The hidden detail', 20], ['Use of the tiny space', 15]]},
  {id: 'a-thousand-flowers', no: 3, house: 'thread', flower: 'cornflower', name: 'A Thousand Flowers', line: 'Design a cloth that could go on for ever.', size: [1, 2], lo: 6,
    twin: 'Weavers in the southern Netherlands sowed their tapestries with so many flowers that the style is still called mille-fleurs, a thousand flowers. Phulkari, the embroidery of Punjab, simply means flower work.',
    make: 'One pattern tile that repeats without a seam, on paper or on a screen, and one drawing of what the cloth would be used for.', hand: 'The tile, the tile repeated three by three, and your drawing.', why: 'Small, blue, and never alone in a field.',
    marks: [['The pattern', 35], ['It really repeats', 25], ['Colour', 20], ['A good use for it', 20]]},
  {id: 'a-gift-of-thread', no: 4, house: 'thread', flower: 'camellia', name: 'A Gift of Thread', line: 'Make something small by hand, for somebody.', size: [1, 1], lo: 6,
    twin: 'Bruges tells of a girl who copied gossamer in thread and made the first lace. Lucknow tells of a traveller who paid for water with a stitch. In both stories the thread is a gift.',
    make: 'Something no larger than a handkerchief: stitched, knotted, woven, crocheted or looped. Beginners are very welcome.', hand: 'Four photos (two of them half finished), and a note: who taught you, and who is it for?', why: 'This one was drawn in Ghent, for a magazine of hothouse flowers.',
    marks: [['The work of your hands', 40], ['The idea', 25], ['The note', 20], ['What you learned on the way', 15]]},
  {id: 'one-page-two-worlds', no: 5, house: 'ink', flower: 'dahlia', name: 'One Page, Two Worlds', line: 'A comic on a single page.', size: [1, 2], lo: 6,
    twin: 'Belgium calls comics the ninth art and paints them on the houses of Brussels. In Bengal, painters unroll their stories and sing them picture by picture.',
    make: 'One page, five to nine panels. Somebody from India and somebody from Belgium meet, and by the last panel something has changed. One panel has to manage without words.', hand: 'One page as a PDF or a clear photo, and your first rough sketch.', why: 'These days the flower carpet on the Grand-Place in Brussels is mostly dahlias.',
    marks: [['The story in pictures', 35], ['Two characters we’d know again', 25], ['Words, and leaving them out', 20], ['The last panel', 20]]},
  {id: 'the-fox-and-the-jackal', no: 6, house: 'ink', flower: 'fritillary', name: 'The Fox and the Jackal', line: 'Write the fable in which two old tricksters finally meet.', size: [1, 1], lo: 6,
    twin: 'Reynaert the fox has been talking his way out of trouble in Flanders since the thirteenth century. The jackals of the Panchatantra have been at it far longer.',
    make: 'A story of up to 800 words, in English or Hindi. The fox and at least one jackal are in it. Somebody ends up wiser, and it needn’t be them.', hand: 'The story, typed or in clear handwriting.', why: 'The crown imperial smells of fox. Gardeners say it keeps the moles away.',
    marks: [['The story', 35], ['Two clever voices', 25], ['Your own language', 25], ['The ending', 15]]},
  {id: 'a-word-for-belgium', no: 7, house: 'tongues', flower: 'narcissus', name: 'A Word for Belgium', line: 'Send them a word they haven’t got.', size: [1, 1], lo: 6,
    twin: 'Belgium lives in three languages. India’s constitution names twenty-two. Every one of them has a word that nobody else has.',
    make: 'Take one word from the language you speak at home, one that English can’t manage in a single word. Explain it to somebody your age in Brussels, so they start using it.', hand: 'A recording of up to 90 seconds, or one page with a drawing.', why: 'Echo loved Narcissus, and could only give him back his own last words.',
    marks: [['We understand it', 30], ['We can feel it', 30], ['The choice of word', 25], ['Your example', 15]]},
  {id: 'the-town-with-three-languages', no: 8, house: 'tongues', flower: 'iris', name: 'The Town with Three Languages', line: 'Three people, one town, one page that everybody signs.', size: [3, 3], lo: 8,
    twin: 'Belgium has been settling this question for almost two centuries, in Dutch, French and German. India does it in twenty-two languages and twenty-eight states.',
    make: 'Each of you speaks for one language group of an invented town. Decide together: which language for the school, the street signs, the fire brigade? Write down what you agree, on one page.', hand: 'The signed page, and a recording of up to five minutes of the three of you working it out.', why: 'The yellow iris is the flower of Brussels, where the languages meet.',
    marks: [['A page all three can live with', 35], ['Fair to each side', 25], ['How you argued', 25], ['Clear writing', 15]]},
  {id: 'sax-sitar-you', no: 9, house: 'stage', flower: 'bombax', name: 'Sax, Sitar, You', line: 'Two musical worlds, two minutes.', size: [1, 4], lo: 6,
    twin: 'Adolphe Sax of Dinant wanted an instrument with the strength of brass and the softness of wood, so he built one. The sitar has strings that nobody plucks. They sing because the others do.',
    make: 'A piece of up to two minutes in which an Indian way of making music and a European one talk to each other. Instruments, voices, buckets and spoons all count.', hand: 'One recording in a single take, and two lines on who is talking to whom.', why: 'The silk cotton tree flowers like a brass section.',
    marks: [['Listening to each other', 30], ['Playing or singing', 30], ['The idea', 25], ['Beginning and end', 15]]},
  {id: 'the-leap', no: 10, house: 'stage', flower: 'peony', name: 'The Leap', line: 'Tell one great jump with your whole body.', size: [1, 6], lo: 6,
    twin: 'They say Bayard cleared the Meuse with four brothers on his back, and that Chetak, wounded, cleared a stream with one rider. In the songs neither horse has ever come down.',
    make: 'Up to three minutes of dance, mime or spoken theatre about a leap: a horse’s, or one of your own.', hand: 'One video in a single take. No costume needed, and no effects.', why: 'A peony stays rolled up for weeks. Then it opens.',
    marks: [['The telling', 35], ['Movement or voice', 30], ['The moment of the leap', 20], ['Working together, or alone', 15]]},
  {id: 'the-next-praline', no: 11, house: 'table', flower: 'carnation', name: 'The Next Praline', line: 'Invent a filled chocolate that belongs to both countries.', size: [1, 2], lo: 6,
    twin: 'Jean Neuhaus gave chocolate a soft heart in Brussels in 1912. Indian sweet makers have been hiding things in the middle of sweets for rather longer.',
    make: 'Draw it whole and cut in half. Tell us what’s inside, and why those flavours like each other. Give it a name and a box. You don’t have to cook anything.', hand: 'One page or one slide with the drawing, the filling, the name and the box.', why: 'Its old name is clove pink. People put it in their wine, for the spice.',
    marks: [['The idea of the filling', 35], ['It could really be made', 20], ['Drawing', 25], ['Name and box', 20]]},
  {id: 'the-recipe-exchange', no: 12, house: 'table', flower: 'marigold', name: 'The Recipe Exchange', line: 'Write down the dish your family never wrote down.', size: [1, 1], lo: 6,
    twin: 'Somebody in Liège learned waffles from a grandmother who never measured anything. So did somebody in Lucknow, with sevaiyan.',
    make: 'Cook with whoever knows how. Write the recipe so that a Belgian your age could follow it, and tell us about the person who showed you.', hand: 'One page of recipe, one page about the cook, and a photo or a drawing of the dish.', why: 'On feast days it hangs over the kitchen door.',
    marks: [['The cook', 35], ['A recipe that works', 30], ['Detail', 20], ['The picture', 15]]},
  {id: 'day-one', no: 13, house: 'light', flower: 'daisy', name: 'Day One', line: 'Explain the beginning of everything to an eight-year-old.', size: [1, 2], lo: 6,
    twin: 'Georges Lemaître, a priest from Charleroi, traced the whole universe back to one small beginning. A poet of the Rig Veda had asked the question three thousand years earlier, and left it open.',
    make: 'Two minutes of video or one poster. Get the science right, use nothing an eight-year-old wouldn’t know, and leave them with one good question.', hand: 'The video or the poster, and the question.', why: 'Daisy comes from day’s eye. It opens in the morning.',
    marks: [['The science is right', 30], ['An eight-year-old gets it', 30], ['Imagination', 25], ['The question you leave', 15]]},
  {id: 'a-window-for-two', no: 14, house: 'light', flower: 'palash', name: 'A Window for Two', line: 'Design a window that does something to the light.', size: [1, 2], lo: 6,
    twin: 'Victor Horta bent iron and glass in Brussels until sunlight came down through the middle of the house. The stone screens of Agra and Ahmedabad cut the same sun into stars.',
    make: 'A window for a room you know. Cut it from paper or card, hold it up to a lamp, and look at what it does to the floor.', hand: 'A photo of the window, a photo of its light, and a sentence on the room.', why: 'Palash is called the flame of the forest.',
    marks: [['What the light does', 35], ['Design', 30], ['Making', 20], ['The right window for the room', 15]]}
];
export const FIND = new Map(COMPETITIONS.map(c => [c.id, c]));
export const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN');

/* what an order costs. The server calls this too. null: the list makes no sense */
export function quote(items, mode, code) {
  const P = PROGRAMME; if (!Array.isArray(items) || !items.length || items.length > COMPETITIONS.length) return null;
  const seen = new Set(), codes = []; let sub = 0, heads = 0;
  for (const it of items) { const c = FIND.get(String((it && it.id) || '')), n = Number(it && it.n); if (!c || seen.has(c.id) || !Number.isInteger(n) || n < 1 || n > P.most) return null; seen.add(c.id); sub += P.fee * n; heads += n; codes.push([c.no, n]); }
  const off = code ? P.codes[code] || 0 : 0, school = mode === 'school' && heads >= P.schoolFrom ? sub * P.schoolOff / 100 : 0, cut = (sub - school) * off / 100, total = Math.round(sub - school - cut);
  return {sub, heads, school, cut, total, codes: codes.sort((a, b) => a[0] - b[0]).map(c => c.join('x'))};
}
/* a team has to come out even: five people can't enter a game for three */
export const fits = (c, n) => { const [a, b] = c.size; for (let k = 1; k <= n; k++) if (n >= k * a && n <= k * b) return true; return false; };
export const team = c => { const [a, b] = c.size; return b === 1 ? 'On your own' : a === b ? `Teams of ${['', '', 'two', 'three', 'four', 'five', 'six'][a]}` : b === 2 ? 'Alone or as a pair' : `Alone, or up to ${['', '', '', 'three', 'four', 'five', 'six'][b]} of you`; };
