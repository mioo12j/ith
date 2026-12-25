// POST /api/exchange-order: registration for the Curiosity Exchange (Razorpay).
//
// Works like create-order.js, with two differences. The price list isn't here: it
// comes from belgium/js/programme.js, the same file the pages read, so the two can't
// drift apart. And there is a second lock. While the programme is a proposal nobody
// may be charged, so the door only opens when BOTH are true:
//   1. programme.js says  status: 'open'
//   2. the environment has  EXCHANGE_OPEN = yes
// The keys are the ones Talent Utsav uses (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET), and
// verify-payment.js checks the signature afterwards.
import { PROGRAMME, FIND, quote, fits } from "../../belgium/js/programme.js";

const MAX_RUPEES = 500000;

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
  const open = PROGRAMME.status === "open" && String(env.EXCHANGE_OPEN || "").toLowerCase() === "yes";
  if (!open) return json({ error: "Registration for the Curiosity Exchange isn’t open. You haven’t been charged." }, 403);
  if (PROGRAMME.closes && Date.now() > Date.parse(PROGRAMME.closes)) return json({ error: "Registration for the Curiosity Exchange has closed." }, 403);

  const keyId = env.RAZORPAY_KEY_ID, keySecret = env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return json({ error: `We can’t take payments just now. Please write to ${PROGRAMME.mail} and we’ll help.` }, 503);

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Invalid request." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);

  const mode = clean(body.mode, 20) === "school" ? "school" : "me";
  const code = clean(body.code, 20).toUpperCase();
  if (code && !Object.hasOwn(PROGRAMME.codes, code)) return json({ error: "That code isn’t valid any more. Please remove it and try again." }, 400);

  const order = quote(body.items, mode, code);
  if (!order) return json({ error: "We couldn’t read which competitions you chose. Please refresh the page and try again." }, 400);
  const odd = body.items.find((i) => !fits(FIND.get(String(i.id)), Number(i.n)));
  if (odd) return json({ error: `The number of students for ${FIND.get(String(odd.id)).name} doesn’t come out even. Please go back and change it.` }, 400);
  if (order.total !== Math.round(Number(body.amountToPay))) return json({ error: "The total on your screen doesn’t match our prices. Please refresh the page and try again." }, 409);
  if (!(order.total >= 1 && order.total <= MAX_RUPEES)) return json({ error: `That order is too large to pay for online. Please write to ${PROGRAMME.mail} and we’ll sort it out.` }, 400);

  const name = clean(body.name), email = clean(body.email, 160), phone = clean(body.phone, 20);
  if (!name || !email || !phone) return json({ error: "Please fill in your name, email and phone." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (!/^[0-9+\-\s]{7,20}$/.test(phone)) return json({ error: "Please enter a valid phone number." }, 400);

  // Razorpay keeps 15 notes of 256 characters. The numbered list never gets cut short:
  // "9x3" is competition 9 (see programme.js), three students.
  const notes = {
    event: PROGRAMME.name, mode, name, email, phone,
    grade: clean(body.grade, 24) || "-", school: clean(body.school, 160) || "-", city: clean(body.city, 200) || "-",
    teacher_name: clean(body.teacherName) || "-", teacher_email: clean(body.teacherEmail, 160) || "-", teacher_phone: clean(body.teacherPhone, 20) || "-",
    cart: body.items.map((i) => `${i.n}x ${FIND.get(String(i.id)).name}`).join(", ").slice(0, 250),
    cart_numbers: order.codes.join(" "), code: code || "-", amount_inr: String(order.total),
  };
  const receipt = "CE-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);

  let res, made;
  try {
    res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Basic " + btoa(keyId + ":" + keySecret) },
      body: JSON.stringify({ amount: order.total * 100, currency: "INR", receipt, payment_capture: 1, notes }),
    });
    made = await res.json();
  } catch {
    return json({ error: "Could not reach the payment gateway. Please try again." }, 502);
  }
  if (!res.ok || !made || !made.id) return json({ error: (made && made.error && made.error.description) || "Could not create the order." }, 502);

  // Optional: with a KV store bound as REGISTRATIONS the order is written down here too,
  // and verify-payment.js marks it as paid.
  if (env.REGISTRATIONS) {
    try { await env.REGISTRATIONS.put("order:" + made.id, JSON.stringify({ ...notes, receipt, status: "created", at: new Date().toISOString() })); } catch (e) {}
  }
  return json({ id: made.id, amount: made.amount, currency: made.currency, keyId, receipt });
}

export async function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ error: "Method not allowed." }, 405);
}
