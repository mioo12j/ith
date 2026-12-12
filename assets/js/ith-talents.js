/* Talent Utsav 2026 — /talents registration & payment (Razorpay, server-side order). */
(function () {
  "use strict";
  var RZP_SRC = "https://checkout.razorpay.com/v1/checkout.js";
  var NOTIFY = "https://formsubmit.co/ajax/info@inspiretalenthub.in"; // org inbox record

  var INSTITUTION_DISCOUNT = 0.40;
  var INSTITUTION_MIN_HEADS = 15; // 40% off only from 15 participants (heads) upward
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE_RE = /^[0-9+\-\s]{7,20}$/;

  var cart = new Map(); // id -> {id, name, cat, fee, members}
  var listEl, totalEl, payBtn, msgEl, formEl, doneEl, catalogEl, regEl, subRow, subEl, discRow, discEl, instNote;

  function inr(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  function esc(s){var d=document.createElement("div");d.textContent=s==null?"":s;return d.innerHTML;}
  function val(id){ var e = document.getElementById(id); return e ? e.value.trim() : ""; }

  function ptype() {
    var r = document.querySelector('input[name="ptype"]:checked');
    return r ? r.value : "individual";
  }

  // subtotal, institution discount (only at 15+ heads), and payable total
  function totals() {
    var sub = 0, heads = 0;
    cart.forEach(function (it) { sub += it.fee * it.members; heads += it.members; });
    var inst = ptype() === "institution";
    var qualifies = inst && heads >= INSTITUTION_MIN_HEADS;
    var disc = qualifies ? Math.round(sub * INSTITUTION_DISCOUNT) : 0;
    return { sub: sub, disc: disc, grand: sub - disc, inst: inst, heads: heads, qualifies: qualifies };
  }

  function renderCart() {
    if (!cart.size) {
      listEl.innerHTML = '<li class="tu-cart-empty">No competitions added yet — browse below and press “Add”.</li>';
    } else {
      var html = "";
      cart.forEach(function (it) {
        var sub = it.fee * it.members;
        var mem = it.members > 1 ? (" · " + it.members + " members @ " + inr(it.fee)) : "";
        html += '<li data-id="' + it.id + '"><span class="nm">' + esc(it.name) +
          '<small>' + (it.cat === "tech" ? "Technology & Innovation" : "Multidisciplinary") + mem + '</small></span>' +
          '<span class="amt">' + inr(sub) + '</span>' +
          '<button class="rm" type="button" title="Remove" aria-label="Remove ' + esc(it.name) + '">×</button></li>';
      });
      listEl.innerHTML = html;
    }
    var t = totals();
    if (subRow) subRow.hidden = !t.qualifies;
    if (discRow) discRow.hidden = !t.qualifies;
    if (t.qualifies) { if (subEl) subEl.textContent = inr(t.sub); if (discEl) discEl.textContent = "−" + inr(t.disc); }
    totalEl.textContent = inr(t.grand);
    if (instNote) {
      if (t.inst && cart.size && !t.qualifies) {
        var need = INSTITUTION_MIN_HEADS - t.heads;
        instNote.hidden = false;
        instNote.textContent = "Add " + need + " more participant" + (need === 1 ? "" : "s") +
          " — the 40% school discount applies from " + INSTITUTION_MIN_HEADS + " heads (" + t.heads + " so far).";
      } else { instNote.hidden = true; }
    }
    payBtn.disabled = cart.size === 0;
    // reflect added state on cards
    document.querySelectorAll(".tu-card").forEach(function (c) {
      var id = +c.getAttribute("data-id");
      var inC = cart.has(id);
      c.classList.toggle("in-cart", inC);
      var b = c.querySelector(".tu-add-btn");
      if (b) { b.classList.toggle("added", inC); b.textContent = inC ? "✓ Added" : "＋ Add to registration"; }
    });
  }

  function addCard(card) {
    var id = +card.getAttribute("data-id");
    var sel = card.querySelector(".tu-mem-sel");
    var members = sel ? (+sel.value || 1) : (+card.getAttribute("data-min") || 1);
    cart.set(id, {
      id: id,
      name: card.getAttribute("data-name"),
      cat: card.getAttribute("data-cat"),
      fee: +card.getAttribute("data-fee"),
      members: members
    });
    renderCart();
  }

  function wireCatalog() {
    catalogEl.addEventListener("click", function (e) {
      var btn = e.target.closest(".tu-add-btn");
      if (!btn) return;
      var card = btn.closest(".tu-card");
      var id = +card.getAttribute("data-id");
      if (cart.has(id)) { cart.delete(id); renderCart(); }
      else addCard(card);
    });
    catalogEl.addEventListener("change", function (e) {
      var sel = e.target.closest(".tu-mem-sel");
      if (!sel) return;
      var card = sel.closest(".tu-card");
      var id = +card.getAttribute("data-id");
      if (cart.has(id)) { cart.get(id).members = +sel.value || 1; renderCart(); }
    });
  }

  function wireCart() {
    listEl.addEventListener("click", function (e) {
      var rm = e.target.closest(".rm");
      if (!rm) return;
      var li = rm.closest("li");
      cart.delete(+li.getAttribute("data-id"));
      renderCart();
    });
  }

  function showMsg(kind, text) {
    msgEl.className = "tu-msg " + kind;
    msgEl.textContent = text;
    if (kind === "err") msgEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function collectForm() {
    var type = ptype();
    if (type === "institution") {
      return {
        type: type,
        school: val("f-cschool"), address: val("f-caddress"), principal: val("f-principal"),
        teacherName: val("f-tname"), teacherEmail: val("f-temail"), teacherPhone: val("f-tphone"),
        // primary contact (teacher-in-charge) for the gateway prefill
        name: val("f-tname"), email: val("f-temail"), phone: val("f-tphone")
      };
    }
    return {
      type: type,
      name: val("f-iname"), email: val("f-iemail"), phone: val("f-iphone"),
      grade: val("f-igrade"), section: val("f-isection"),
      school: val("f-ischool"), address: val("f-iaddress")
    };
  }

  function validForm(d) {
    if (d.type === "institution") {
      if (!d.school || !d.address || !d.principal || !d.teacherName || !d.teacherEmail || !d.teacherPhone)
        return "Please complete the school name, address, principal and teacher-in-charge details.";
      if (!EMAIL_RE.test(d.teacherEmail)) return "Please enter a valid teacher-in-charge email.";
      if (!PHONE_RE.test(d.teacherPhone)) return "Please enter a valid teacher-in-charge contact number.";
      return null;
    }
    if (!d.name || !d.email || !d.phone || !d.grade || !d.section || !d.school || !d.address)
      return "Please complete your name, email, phone, class, section, school and address.";
    if (!EMAIL_RE.test(d.email)) return "Please enter a valid email address.";
    if (!PHONE_RE.test(d.phone)) return "Please enter a valid phone number.";
    return null;
  }

  function loadRazorpay() {
    return new Promise(function (res, rej) {
      if (window.Razorpay) return res();
      var s = document.createElement("script");
      s.src = RZP_SRC; s.onload = res; s.onerror = function () { rej(new Error("checkout")); };
      document.head.appendChild(s);
    });
  }

  function cartPayload() {
    var arr = []; cart.forEach(function (it) { arr.push({ id: it.id, members: it.members, name: it.name }); }); return arr;
  }

  function recordRegistration(d, paymentId, amount) {
    var items = [];
    cart.forEach(function (it) { items.push(it.name + " (x" + it.members + ")"); });
    var body = {
      _subject: "Talent Utsav 2026 — Registration + Payment",
      Type: d.type === "institution" ? "Institution (40% off)" : "Individual",
      Competitions: items.join("; "),
      Amount: inr(amount), PaymentID: paymentId
    };
    if (d.type === "institution") {
      body.School = d.school; body.Address = d.address; body.Principal = d.principal;
      body.TeacherInCharge = d.teacherName; body.TeacherEmail = d.teacherEmail; body.TeacherPhone = d.teacherPhone;
    } else {
      body.Name = d.name; body.Email = d.email; body.Phone = d.phone;
      body.Class = d.grade; body.Section = d.section; body.School = d.school; body.Address = d.address;
    }
    try {
      fetch(NOTIFY, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      }).catch(function () {});
    } catch (e) {}
  }

  function succeed(d, paymentId, amount) {
    recordRegistration(d, paymentId, amount);
    regEl.querySelector(".tu-reg__grid").style.display = "none";
    msgEl.style.display = "none";
    doneEl.classList.add("show");
    doneEl.querySelector(".pid").textContent = paymentId;
    doneEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function pay() {
    var d = collectForm();
    var err = validForm(d);
    if (err) { showMsg("err", err); return; }
    if (!cart.size) { showMsg("err", "Please add at least one competition."); return; }

    payBtn.disabled = true;
    var old = payBtn.textContent; payBtn.textContent = "Preparing secure checkout…";

    fetch("/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({}, d, { cart: cartPayload() }))
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.j && res.j.error || "Could not start checkout.");
        return loadRazorpay().then(function () { return res.j; });
      })
      .then(function (order) {
        var rzp = new window.Razorpay({
          key: order.keyId,
          order_id: order.orderId,
          amount: order.amount,
          currency: order.currency,
          name: "Inspire Talent Hub",
          description: "Talent Utsav 2026 registration",
          image: "/assets/logo.jpeg",
          prefill: { name: d.name, email: d.email, contact: d.phone },
          notes: { school: d.school, grade: d.grade },
          theme: { color: "#7a1246" },
          handler: function (resp) {
            showMsg("ok", "Payment received — verifying…");
            fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature
              })
            })
              .then(function (r) { return r.json(); })
              .then(function (v) {
                if (v && v.ok) succeed(d, resp.razorpay_payment_id, order.amount / 100);
                else showMsg("err", "We received your payment but could not verify it automatically. Please email info@inspiretalenthub.in with your payment id " + resp.razorpay_payment_id + ".");
              })
              .catch(function () {
                showMsg("err", "Payment captured. If you do not get a confirmation, email info@inspiretalenthub.in with payment id " + resp.razorpay_payment_id + ".");
              });
          },
          modal: {
            ondismiss: function () { payBtn.disabled = false; payBtn.textContent = old; showMsg("err", "Checkout closed before payment. Your competitions are still saved."); }
          }
        });
        rzp.on("payment.failed", function (r) {
          payBtn.disabled = false; payBtn.textContent = old;
          showMsg("err", "Payment failed: " + (r.error && r.error.description || "please try again."));
        });
        rzp.open();
        payBtn.textContent = old;
      })
      .catch(function (e) {
        payBtn.disabled = false; payBtn.textContent = old;
        showMsg("err", e.message || "Something went wrong. Please try again.");
      });
  }

  function init() {
    catalogEl = document.getElementById("tu-catalog");
    regEl = document.getElementById("register");
    listEl = document.getElementById("tu-cart-list");
    totalEl = document.getElementById("tu-total");
    payBtn = document.getElementById("tu-pay");
    msgEl = document.getElementById("tu-msg");
    formEl = document.getElementById("tu-form");
    doneEl = document.getElementById("tu-done");
    subRow = document.getElementById("tu-subrow");
    subEl = document.getElementById("tu-sub");
    discRow = document.getElementById("tu-discrow");
    discEl = document.getElementById("tu-discount");
    instNote = document.getElementById("tu-instnote");
    if (!catalogEl || !regEl) return;
    wireCatalog();
    wireCart();
    // participant-type toggle: swap field groups and re-price (institution = 40% off)
    document.querySelectorAll('input[name="ptype"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var t = ptype();
        document.querySelectorAll(".tu-group").forEach(function (g) {
          g.hidden = g.getAttribute("data-group") !== t;
        });
        showMsg("", "");
        renderCart();
      });
    });
    payBtn.addEventListener("click", pay);
    formEl.addEventListener("submit", function (e) { e.preventDefault(); pay(); });
    renderCart();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
