// POST /api/create-order — creates a Razorpay order for a Talent Utsav registration.
// The amount is computed ON THE SERVER from the submitted cart against a fixed
// price table, so the browser can never dictate the price. The secret key lives
// only in the Cloudflare Pages environment (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)
// and never reaches the client. The public key id is returned for Checkout.

const FEE_TECH = 800;   // Technology & Innovation (competitions 01–25)
const FEE_MULTI = 500;  // Multidisciplinary       (competitions 26–50)
const INSTITUTION_DISCOUNT = 0.40; // 40% off for schools registering their students
const INSTITUTION_MIN_HEADS = 15;  // ...only from 15 participants (heads) upward
const MAX_MEMBERS = 8;
const MAX_RUPEES = 500000; // Razorpay per-order ceiling we allow

function feeFor(id) {
  if (id >= 1 && id <= 25) return FEE_TECH;
  if (id >= 26 && id <= 50) return FEE_MULTI;
  return null;
}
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
    return json({ error: "Payments are not configured yet. Please contact info@inspiretalenthub.in." }, 503);
  }

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Invalid request." }, 400); }

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_RE = /^[0-9+\-\s]{7,20}$/;
  const type = clean(body.type, 20) === "institution" ? "institution" : "individual";

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 20);
  const grade = clean(body.grade, 20);
  const section = clean(body.section, 16);
  const school = clean(body.school, 160);
  const address = clean(body.address, 250);
  const principal = clean(body.principal, 120);
  const teacherName = clean(body.teacherName, 120);
  const teacherEmail = clean(body.teacherEmail, 160);
  const teacherPhone = clean(body.teacherPhone, 20);

  if (type === "institution") {
    if (!school || !address || !principal || !teacherName || !teacherEmail || !teacherPhone) {
      return json({ error: "Please fill in the school name, address, principal and teacher-in-charge details." }, 400);
    }
    if (!EMAIL_RE.test(teacherEmail)) return json({ error: "Please enter a valid teacher-in-charge email." }, 400);
    if (!PHONE_RE.test(teacherPhone)) return json({ error: "Please enter a valid teacher-in-charge contact number." }, 400);
  } else {
    if (!name || !email || !phone || !grade || !section || !school || !address) {
      return json({ error: "Please fill in your name, email, phone, class, section, school and address." }, 400);
    }
    if (!EMAIL_RE.test(email)) return json({ error: "Please enter a valid email address." }, 400);
    if (!PHONE_RE.test(phone)) return json({ error: "Please enter a valid phone number." }, 400);
  }

  const cart = Array.isArray(body.cart) ? body.cart : [];
  if (!cart.length) return json({ error: "Please add at least one competition." }, 400);
  if (cart.length > 50) return json({ error: "Too many items." }, 400);

  let rupees = 0;
  let heads = 0;
  const seen = new Set();
  const lines = [];
  for (const row of cart) {
    const id = parseInt(row && row.id, 10);
    let members = parseInt(row && row.members, 10);
    const fee = feeFor(id);
    if (!fee) return json({ error: "Unknown competition in cart." }, 400);
    if (seen.has(id)) return json({ error: "Duplicate competition in cart." }, 400);
    seen.add(id);
    if (!(members >= 1)) members = 1;
    if (members > MAX_MEMBERS) members = MAX_MEMBERS;
    rupees += fee * members;
    heads += members;
    // readable label from the (display-only) name the client sent; price never
    // depends on it. Falls back to the id.
    const nm = clean(row && row.name, 60) || ("#" + id);
    lines.push(nm + (members > 1 ? " x" + members : ""));
  }
  // Institutions get 40% off the whole total, but only from 15 participants (heads) upward.
  const subtotal = rupees;
  const qualifies = type === "institution" && heads >= INSTITUTION_MIN_HEADS;
  const discount = qualifies ? Math.round(subtotal * INSTITUTION_DISCOUNT) : 0;
  const payable = subtotal - discount;
  if (payable < 1 || payable > MAX_RUPEES) {
    return json({ error: "Order total is out of range." }, 400);
  }

  const notes = {
    event: "Talent Utsav 2026",
    type: type === "institution" ? (qualifies ? "Institution (40% off)" : "Institution") : "Individual",
    school: school,
    address: address,
    competitions: String(cart.length),
    heads: String(heads),
    entries: lines.join(", ").slice(0, 250), // Razorpay caps each note value at 256 chars
    amount_inr: String(payable),
  };
  if (type === "institution") {
    notes.principal = principal;
    notes.teacher_name = teacherName;
    notes.teacher_email = teacherEmail;
    notes.teacher_phone = teacherPhone;
    notes.subtotal_inr = String(subtotal);
    notes.discount_inr = String(discount);
  } else {
    notes.name = name;
    notes.email = email;
    notes.phone = phone;
    notes.grade = "Class " + grade;
    notes.section = section || "-";
  }

  const receipt = "TU26-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  const payload = {
    amount: payable * 100, // paise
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

  return json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: keyId,
    receipt: receipt,
  });
}

export async function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ error: "Method not allowed." }, 405);
}
