// POST /api/verify-payment — verifies the Razorpay Checkout signature server-side.
// Signature = HMAC_SHA256(order_id + "|" + payment_id, RAZORPAY_KEY_SECRET).
// Returns { ok: true } only when it matches, so a success screen can never be faked.

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
function toHex(buf) {
  const b = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i++) s += b[i].toString(16).padStart(2, "0");
  return s;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const keySecret = env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return json({ ok: false, error: "Not configured." }, 503);

  let body;
  try { body = await request.json(); }
  catch { return json({ ok: false, error: "Invalid request." }, 400); }

  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  if (!orderId || !paymentId || !signature) {
    return json({ ok: false, error: "Missing fields." }, 400);
  }

  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(keySecret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sigBuf = await crypto.subtle.sign(
    "HMAC", key, new TextEncoder().encode(orderId + "|" + paymentId)
  );
  const expected = toHex(sigBuf);

  // constant-time-ish comparison
  let ok = expected.length === signature.length;
  for (let i = 0; i < expected.length && i < signature.length; i++) {
    if (expected.charCodeAt(i) !== signature.charCodeAt(i)) ok = false;
  }

  if (!ok) return json({ ok: false, error: "Signature mismatch." }, 400);

  // Mark the stored registration as paid, when the optional KV store is bound.
  if (env.REGISTRATIONS) {
    try {
      const key = "order:" + orderId;
      const rec = JSON.parse((await env.REGISTRATIONS.get(key)) || "null");
      if (rec) {
        rec.status = "paid"; rec.paymentId = paymentId; rec.paidAt = new Date().toISOString();
        await env.REGISTRATIONS.put(key, JSON.stringify(rec));
      }
    } catch (e) {}
  }
  return json({ ok: true, paymentId: paymentId });
}

export async function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ ok: false, error: "Method not allowed." }, 405);
}
