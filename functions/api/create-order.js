// POST /api/create-order — creates a Razorpay order for a Talent Utsav registration.
// The amount is computed ON THE SERVER from the submitted cart against a fixed
// price table, so the browser can never dictate the price. The secret key lives
// only in the Cloudflare Pages environment (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)
// and never reaches the client. The public key id is returned for Checkout.

const FEE_TECH = 800;   // Technology & Innovation (competitions 01–25)
const FEE_MULTI = 500;  // Multidisciplinary       (competitions 26–50)
const MAX_MEMBERS = 8;
const MAX_RUPEES = 500000; // Razorpay per-order ceiling we allow
// Registrations close at this moment (IST). Override with the REG_CLOSES env var
// (an ISO date) in Cloudflare Pages without a code change.
const REG_CLOSES_DEFAULT = "2027-01-16T23:59:59+05:30";
// Razorpay allows at most 15 note keys per order, each value up to 256 characters.
const NOTE_MAX = 250;
const ENTRY_NOTE_KEYS = 3; // entries, entries_2, entries_3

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

  const closes = Date.parse(env.REG_CLOSES || REG_CLOSES_DEFAULT);
  if (closes && Date.now() > closes) {
    return json({ error: "Registrations for Talent Utsav 2026 are closed." }, 403);
  }

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Invalid request." }, 400); }

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 20);
  const grade = clean(body.grade, 20);
  const section = clean(body.section, 20);
  const school = clean(body.school, 160);
  const schoolAddress = clean(body.schoolAddress, 200);
  const city = clean(body.city, 80);
  const coordinator = clean(body.coordinator, 120);

  if (!name || !email || !phone || !grade || !section || !school || !schoolAddress || !city) {
    return json({ error: "Please fill in the student's name, email, phone, class, section, city, school and full school address." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }
  if (!/^[0-9+\-\s]{7,20}$/.test(phone)) {
    return json({ error: "Please enter a valid phone number." }, 400);
  }

  const cart = Array.isArray(body.cart) ? body.cart : [];
  if (!cart.length) return json({ error: "Please add at least one competition." }, 400);
  if (cart.length > 50) return json({ error: "Too many items." }, 400);

  let rupees = 0;
  const seen = new Set();
  const lines = [];
  const entries = [];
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
    // readable label from the (display-only) name the client sent; price never
    // depends on it. Falls back to the id.
    const nm = clean(row && row.name, 60) || ("#" + id);
    // Other participants in this entry (participant 1 is the student above).
    const rawTeam = Array.isArray(row && row.team) ? row.team.slice(0, members - 1) : [];
    const team = rawTeam.map(function (m) {
      return {
        name: clean(m && m.name, 80), grade: clean(m && m.grade, 4),
        section: clean(m && m.section, 20), school: clean(m && m.school, 160),
      };
    });
    if (team.length < members - 1 || team.some(function (m) { return !m.name || !m.grade; })) {
      return json({ error: "Please add the name and class of every participant in " + nm + "." }, 400);
    }
    const who = team.map(function (m) {
      return m.name + " " + m.grade + (m.section ? "-" + m.section : "") + (m.school && m.school !== school ? " (" + m.school + ")" : "");
    });
    lines.push(String(id).padStart(2, "0") + " " + nm + (who.length ? " + " + who.join(" / ") : ""));
    entries.push({ id: id, competition: nm, members: members, fee: fee, team: team });
  }
  if (rupees < 1 || rupees > MAX_RUPEES) {
    return json({ error: "Order total is out of range." }, 400);
  }

  const receipt = "TU26-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  // The full entry list can be longer than one note allows, so spread it over
  // up to three note keys; anything beyond that is kept in the full record.
  const entryText = lines.join("; ");
  const entryNotes = {};
  for (let i = 0; i < ENTRY_NOTE_KEYS; i++) {
    const part = entryText.slice(i * NOTE_MAX, (i + 1) * NOTE_MAX);
    if (!part) break;
    entryNotes[i === 0 ? "entries" : "entries_" + (i + 1)] = part;
  }
  if (entryText.length > NOTE_MAX * ENTRY_NOTE_KEYS) {
    const last = "entries_" + ENTRY_NOTE_KEYS;
    entryNotes[last] = entryNotes[last].slice(0, NOTE_MAX - 22) + " ...(full list emailed)";
  }
  const notes = Object.assign({
    event: "Talent Utsav 2026",
    name: name, email: email, phone: phone,
    grade: "Class " + grade + "-" + section, school: school,
    school_address: schoolAddress, city: city,
    coordinator: coordinator || "-",
    competitions: String(cart.length),
    amount_inr: String(rupees),
  }, entryNotes); // 11 + up to 3 = 14 keys, under Razorpay's 15
  for (const k in notes) notes[k] = String(notes[k]).slice(0, 256);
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

  // Optional full record: if a KV namespace is bound as REGISTRATIONS in
  // Cloudflare Pages, keep every registration there (paid or not).
  if (env.REGISTRATIONS) {
    const record = {
      orderId: order.id, receipt: receipt, createdAt: new Date().toISOString(), status: "created",
      student: { name: name, email: email, phone: phone, grade: grade, section: section,
        school: school, schoolAddress: schoolAddress, city: city, coordinator: coordinator },
      entries: entries, amountInr: rupees,
    };
    try { await env.REGISTRATIONS.put("order:" + order.id, JSON.stringify(record)); } catch (e) {}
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
