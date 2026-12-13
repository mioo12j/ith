// POST /api/create-order — Talent Utsav 2026 registration (Razorpay).
//
// The browser sends the cart (competition number and participants) and any
// coupon code; the server works out the amount from its own fee table,
// creates the Razorpay order, and records the registration in the notes. The secret key lives only in the
// Cloudflare Pages environment (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) and
// never reaches the browser.

const MAX_RUPEES = 500000;   // Razorpay per-order ceiling we allow
// Registrations close at this moment (IST). Override with REG_CLOSES env var.
const REG_CLOSES_DEFAULT = "2027-01-05T23:59:59+05:30";

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
// Fees per participant. Competitions 1–25 are Science & Technology,
// 26–50 are Multidisciplinary (same order as the brochure and the page).
const FEE_SCI = 800;
const FEE_MULTI = 500;
const SCHOOL_MIN_HEADS = 15;      // 40% off for schools at 15+ participants
const SCHOOL_DISCOUNT = 0.40;
const COUPONS = { UTSAV15: 15 };  // code -> percent off

function priceCart(cart, mode, couponCode) {
  if (!Array.isArray(cart) || !cart.length || cart.length > 50) {
    return { error: "Your cart is empty. Please add a competition and try again." };
  }
  let subtotal = 0, heads = 0;
  const seen = new Set();
  for (const line of cart) {
    const no = Math.round(Number(line && line.no));
    const n = Math.round(Number(line && line.n));
    if (!(no >= 1 && no <= 50) || seen.has(no) || !(n >= 1 && n <= 99)) {
      return { error: "Something in your cart isn't valid. Please refresh and try again." };
    }
    seen.add(no);
    subtotal += (no <= 25 ? FEE_SCI : FEE_MULTI) * n;
    heads += n;
  }
  const school = (mode === "school" && heads >= SCHOOL_MIN_HEADS) ? subtotal * SCHOOL_DISCOUNT : 0;
  const after = subtotal - school;
  const pct = COUPONS[String(couponCode || "").trim().toUpperCase()] || 0;
  const total = Math.round(Math.max(after - after * (pct / 100), 0));
  return { total, subtotal, heads };
}

function clean(v, max) {
  return String(v == null ? "" : v).replace(/[\r\n]+/g, " ").trim().slice(0, max || 120);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return json({ error: "Payments are not configured yet. Please contact info@inspiretalenthub.in." }, 503);
  }

  const closes = Date.parse(env.REG_CLOSES || REG_CLOSES_DEFAULT);
  if (closes && Date.now() > closes) {
    return json({ error: "Registrations for Talent Utsav 2026 are closed." }, 403);
  }

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Invalid request." }, 400); }

  const mode = clean(body.mode, 20) === "school" ? "school" : "individual";

  // The server sets the price from its own table; the browser's figure is
  // only compared, never trusted.
  const priced = priceCart(body.cart, mode, body.couponCode);
  if (priced.error) return json({ error: priced.error }, 400);
  const rupees = priced.total;
  if (!(rupees >= 1 && rupees <= MAX_RUPEES)) {
    return json({ error: "The order total is out of range. Please refresh and try again." }, 400);
  }
  const shown = Math.round(Number(body.amountToPay));
  if (shown && shown !== rupees) {
    return json({ error: "Your cart total changed. Please refresh the page and try again." }, 409);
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
  const cartSummary = clean(body.cartSummary, 250);
  const cartIds = body.cart.map(function (l) { return Math.round(Number(l.no)) + "x" + Math.round(Number(l.n)); }).join(" ").slice(0, 250);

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
    cart_ids: cartIds || "-",
    coupon: clean(body.couponCode, 20) || "-",
    amount_inr: String(rupees),
  };

  const payload = {
    amount: rupees * 100, // paise
    currency: "INR",
    receipt: receipt,
    payment_capture: 1,
    notes: notes,
  };

  let rzpRes, order;
  try {
    rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": "Basic " + btoa(keyId + ":" + keySecret),
      },
      body: JSON.stringify(payload),
    });
    order = await rzpRes.json();
  } catch {
    return json({ error: "Could not reach the payment gateway. Please try again." }, 502);
  }
  if (!rzpRes.ok || !order || !order.id) {
    const msg = (order && order.error && order.error.description) || "Could not create the order.";
    return json({ error: msg }, 502);
  }

  return json({ id: order.id, amount: order.amount, currency: order.currency, keyId: keyId, receipt: receipt });
}

export async function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ error: "Method not allowed." }, 405);
}
