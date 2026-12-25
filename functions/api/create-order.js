// POST /api/create-order: Talent Utsav 2026 registration (Razorpay).
//
// The browser sends the tickets (which competition, how many participants), who
// they are for, and the total it showed. The amount charged is worked out HERE,
// from the price list below, and the order is refused if the two don't agree.
// The whole registration is then recorded in the order's notes. The secret key
// lives only in the Cloudflare Pages environment (RAZORPAY_KEY_ID /
// RAZORPAY_KEY_SECRET) and never reaches the browser.
//
// To try a payment without spending money, set Razorpay's TEST keys on the
// preview environment. The page uses whichever key id this function returns.

// The fifty competitions in brochure order: 1 to 25, then 26 to 50.
// Keep in step with talent-utsav.html: node tools/check-prices.mjs compares them.
const TECHNOLOGY = [
  "science-quest-quiz", "maths-masters-quiz", "space-explorer-quiz", "world-explorer-geography",
  "earthwise-environment-qu", "logic-league-reasoning-c", "science-in-two-minutes-c",
  "young-scientist-research", "space-habitat-design-cha", "innovation-hub-challenge",
  "young-product-designers", "green-campus-challenge", "robomission-virtual-robo",
  "app-innovators-challenge", "codecraft-programming-ch", "web-design-championship",
  "game-makers-championship", "digital-3d-design-challe", "animation-story-challeng",
  "young-filmmakers-short-f", "logo-brand-identity-chal", "money-smart-financial-li",
  "business-case-challenge", "student-startup-pitch-ch", "sports-strategist-challe",
];
const MULTIDISCIPLINARY = [
  "brainquest-general-knowl", "discover-india-heritage", "wordwise-english-languag",
  "young-voices-essay-compe", "short-story-writing-comp", "young-poets-poetry-compe",
  "comic-strip-challenge", "readers-review-book-chal", "storytelling-spotlight-c",
  "speak-up-speech-competit", "debate-challenge-recorde", "young-journalist-reporti",
  "young-news-anchor-challe", "student-podcast-challeng", "ad-mad-advertising-chall",
  "poster-for-a-purpose-com", "young-artists-drawing-pa", "through-my-lens-photogra",
  "voice-of-tomorrow-singin", "instrumental-music-compe", "dance-expressions-compet",
  "solo-acting-monologue-co", "social-enterprise-challe", "young-museum-curators-ch",
  "young-diplomats-position",
];
const FEE_TECHNOLOGY = 800;        // rupees per participant
const FEE_MULTIDISCIPLINARY = 500;
const SCHOOL_FROM = 15;            // participants needed for the school saving
const SCHOOL_OFF = 40;             // per cent
const CODES = { UTSAV15: 15 };     // promo code -> per cent off, after the school saving

const EVENTS = new Map();
TECHNOLOGY.forEach((id, i) => EVENTS.set(id, { no: i + 1, fee: FEE_TECHNOLOGY }));
MULTIDISCIPLINARY.forEach((id, i) => EVENTS.set(id, { no: i + 26, fee: FEE_MULTIDISCIPLINARY }));

// What an order costs. Returns null when the list of tickets makes no sense.
export function quote(items, mode, code) {
  if (!Array.isArray(items) || !items.length || items.length > EVENTS.size) return null;
  const seen = new Set(), codes = [];
  let subtotal = 0, heads = 0;
  for (const it of items) {
    const ev = EVENTS.get(String((it && it.id) || "")), n = Number(it && it.n);
    if (!ev || seen.has(ev.no) || !Number.isInteger(n) || n < 1 || n > 99) return null;
    seen.add(ev.no); subtotal += ev.fee * n; heads += n; codes.push([ev.no, n]);
  }
  const after = mode === "school" && heads >= SCHOOL_FROM ? subtotal * (100 - SCHOOL_OFF) / 100 : subtotal;
  const total = Math.round(code ? after * (100 - CODES[code]) / 100 : after);
  codes.sort((a, b) => a[0] - b[0]);
  return { subtotal, heads, total, codes: codes.map((c) => c.join("x")) };
}

const MAX_RUPEES = 500000;   // Razorpay per-order ceiling we allow
// Registrations close at this moment (IST). Override with REG_CLOSES env var.
const REG_CLOSES_DEFAULT = "2027-01-10T23:59:59+05:30";

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
function clean(v, max) {
  return String(v == null ? "" : v).replace(/[\r\n]+/g, " ").trim().slice(0, max || 120);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return json({ error: "We can’t take payments just now. Please write to info@inspiretalenthub.in and we’ll help." }, 503);
  }

  const closes = Date.parse(env.REG_CLOSES || REG_CLOSES_DEFAULT);
  if (closes && Date.now() > closes) {
    return json({ error: "Registration for Talent Utsav 2026 has closed." }, 403);
  }

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Invalid request." }, 400); }

  const mode = clean(body.mode, 20) === "school" ? "school" : "individual";
  const code = clean(body.coupon, 20).toUpperCase();
  if (code && !Object.hasOwn(CODES, code)) return json({ error: "That promo code isn’t valid any more. Please remove it and try again." }, 400);
  const order = quote(body.items, mode, code);
  if (!order) return json({ error: "We couldn’t read your tickets. Please refresh the page and try again." }, 400);
  const rupees = order.total;
  if (rupees !== Math.round(Number(body.amountToPay))) {
    return json({ error: "The total on your screen doesn’t match our prices. Please refresh the page and try again." }, 409);
  }
  if (!(rupees >= 1 && rupees <= MAX_RUPEES)) {
    return json({ error: "That order is too large to pay for online. Please write to info@inspiretalenthub.in and we’ll sort it out." }, 400);
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 20);
  const grade = clean(body.grade, 24);
  const school = clean(body.schoolName, 160);
  const schoolAddress = clean(body.schoolAddress, 200);
  const teacherName = clean(body.teacherName, 120);
  const teacherPhone = clean(body.teacherPhone, 20);
  const teacherEmail = clean(body.teacherEmail, 160);
  // Razorpay keeps 256 characters per note, so names can get cut short on a long order.
  // The numbered list never does: "7x2" is competition 7 in the brochure, two participants.
  const half = order.codes.length > 42 ? 25 : 0;
  const cartSummary = half ? order.codes.slice(0, half).join(" ") : clean(body.cartSummary, 240);

  if (!name || !email || !phone) {
    return json({ error: "Please fill in your name, email and phone." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }
  if (!/^[0-9+\-\s]{7,20}$/.test(phone)) {
    return json({ error: "Please enter a valid phone number." }, 400);
  }

  const receipt = "TU26-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  const notes = {
    event: "Talent Utsav 2026",
    mode: mode,
    name: name, email: email, phone: phone,
    grade: grade || "-", school: school || "-", school_address: schoolAddress || "-",
    teacher_name: teacherName || "-", teacher_phone: teacherPhone || "-", teacher_email: teacherEmail || "-",
    cart: cartSummary || "-",
    cart_numbers: order.codes.slice(half).join(" "),
    promo: code || "-",
    amount_inr: String(rupees),
  };

  const payload = {
    amount: rupees * 100, // paise
    currency: "INR",
    receipt: receipt,
    payment_capture: 1,
    notes: notes,
  };

  let rzpRes, made;
  try {
    rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": "Basic " + btoa(keyId + ":" + keySecret),
      },
      body: JSON.stringify(payload),
    });
    made = await rzpRes.json();
  } catch {
    return json({ error: "Could not reach the payment gateway. Please try again." }, 502);
  }
  if (!rzpRes.ok || !made || !made.id) {
    const msg = (made && made.error && made.error.description) || "Could not create the order.";
    return json({ error: msg }, 502);
  }

  return json({ id: made.id, amount: made.amount, currency: made.currency, keyId: keyId, receipt: receipt });
}

export async function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ error: "Method not allowed." }, 405);
}
