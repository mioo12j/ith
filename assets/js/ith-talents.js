/* Talent Utsav 2026 — /talents registration & payment (Razorpay, server-side order). */
(function () {
  "use strict";
  var RZP_SRC = "https://checkout.razorpay.com/v1/checkout.js";
  var NOTIFY = "https://formsubmit.co/ajax/info@inspiretalenthub.in"; // org inbox record
  // Registrations close at this moment (IST). Keep in step with REG_CLOSES in functions/api/create-order.js.
  var CLOSES = Date.parse("2027-01-16T23:59:59+05:30");
  function isClosed() { return Date.now() > CLOSES; }
  var CLASSES = ["6", "7", "8", "9", "10", "11", "12"];

  var cart = new Map(); // id -> {id, name, cat, fee, members}
  var listEl, totalEl, payBtn, msgEl, formEl, doneEl, catalogEl, regEl;

  function inr(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  function esc(s){var d=document.createElement("div");d.textContent=s==null?"":s;return d.innerHTML;}

  function total() {
    var t = 0; cart.forEach(function (it) { t += it.fee * it.members; }); return t;
  }

  // Extra participants for a team / multi-head entry: participant 1 is the student in the form.
  function syncTeam(it) {
    var need = Math.max(0, it.members - 1);
    it.team = it.team || [];
    while (it.team.length < need) it.team.push({ name: "", grade: "", section: "", school: "" });
    it.team.length = need;
  }
  function teamHtml(it) {
    syncTeam(it);
    if (!it.team.length) return "";
    var h = '<div class="tu-team"><b>Other participants in this entry</b>';
    it.team.forEach(function (m, i) {
      var opts = '<option value="">Class</option>';
      CLASSES.forEach(function (c) { opts += '<option value="' + c + '"' + (m.grade === c ? " selected" : "") + '>' + c + '</option>'; });
      h += '<div class="tu-team-row" data-i="' + i + '">' +
        '<input data-k="name" type="text" maxlength="80" placeholder="Participant ' + (i + 2) + ' full name" value="' + esc(m.name) + '" aria-label="Participant ' + (i + 2) + ' full name">' +
        '<select data-k="grade" aria-label="Participant ' + (i + 2) + ' class">' + opts + '</select>' +
        '<input data-k="section" type="text" maxlength="20" placeholder="Sec." value="' + esc(m.section) + '" aria-label="Participant ' + (i + 2) + ' section">' +
        '<input class="full" data-k="school" type="text" maxlength="160" placeholder="School (leave blank if same school)" value="' + esc(m.school) + '" aria-label="Participant ' + (i + 2) + ' school">' +
        '</div>';
    });
    return h + '</div>';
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
          '<button class="rm" type="button" title="Remove" aria-label="Remove ' + esc(it.name) + '">×</button>' +
          teamHtml(it) + '</li>';
      });
      listEl.innerHTML = html;
    }
    totalEl.textContent = inr(total());
    payBtn.disabled = cart.size === 0 || isClosed();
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
      members: members,
      team: []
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
    function onTeamInput(e) {
      var f = e.target.closest(".tu-team-row [data-k]");
      if (!f) return;
      var row = f.closest(".tu-team-row"), li = f.closest("li");
      var it = cart.get(+li.getAttribute("data-id"));
      if (!it) return;
      syncTeam(it);
      var m = it.team[+row.getAttribute("data-i")];
      if (m) m[f.getAttribute("data-k")] = f.value;
    }
    listEl.addEventListener("input", onTeamInput);
    listEl.addEventListener("change", onTeamInput);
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
    var d = {};
    ["name", "email", "phone", "grade", "section", "school", "schoolAddress", "city", "coordinator"].forEach(function (k) {
      var el = formEl.elements[k];
      d[k] = el ? el.value.trim() : "";
    });
    return d;
  }

  function validForm(d) {
    if (!d.name || !d.email || !d.phone || !d.grade || !d.section || !d.school || !d.schoolAddress || !d.city)
      return "Please complete the student's name, email, phone, class, section, city, school and full school address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return "Please enter a valid email address.";
    if (!/^[0-9+\-\s]{7,20}$/.test(d.phone)) return "Please enter a valid phone number.";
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

  function teamProblem() {
    var bad = null;
    cart.forEach(function (it) {
      syncTeam(it);
      it.team.forEach(function (m, i) {
        if (!bad && (!m.name.trim() || !m.grade)) bad = "Please add the name and class of participant " + (i + 2) + " for " + it.name + ".";
      });
    });
    return bad;
  }

  function cartPayload() {
    var arr = [];
    cart.forEach(function (it) {
      syncTeam(it);
      arr.push({ id: it.id, members: it.members, name: it.name, team: it.team.map(function (m) {
        return { name: m.name.trim(), grade: m.grade, section: m.section.trim(), school: m.school.trim() };
      }) });
    });
    return arr;
  }
  function describe(it) {
    var who = it.team && it.team.length ? " with " + it.team.map(function (m) {
      return m.name.trim() + " (Class " + m.grade + (m.section.trim() ? "-" + m.section.trim() : "") + (m.school.trim() ? ", " + m.school.trim() : "") + ")";
    }).join(", ") : "";
    return it.name + " (x" + it.members + ")" + who;
  }

  function recordRegistration(d, paymentId, amount, orderId) {
    var items = [];
    cart.forEach(function (it) { items.push(describe(it)); });
    try {
      fetch(NOTIFY, {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: "Talent Utsav 2026 — Registration + Payment",
          Name: d.name, Email: d.email, Phone: d.phone, Class: d.grade, Section: d.section,
          School: d.school, SchoolAddress: d.schoolAddress, City: d.city, Coordinator: d.coordinator || "-",
          Competitions: items.join("; "),
          Amount: inr(amount), PaymentID: paymentId, OrderID: orderId || "-"
        })
      }).catch(function () {});
    } catch (e) {}
  }

  function succeed(d, paymentId, amount, orderId) {
    recordRegistration(d, paymentId, amount, orderId);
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
    if (isClosed()) { showMsg("err", "Registrations for Talent Utsav 2026 are closed."); return; }
    var tp = teamProblem();
    if (tp) { showMsg("err", tp); return; }

    payBtn.disabled = true;
    var old = payBtn.textContent; payBtn.textContent = "Preparing secure checkout…";

    fetch("/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: d.name, email: d.email, phone: d.phone, grade: d.grade, section: d.section,
        school: d.school, schoolAddress: d.schoolAddress, city: d.city, coordinator: d.coordinator, cart: cartPayload()
      })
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
                if (v && v.ok) succeed(d, resp.razorpay_payment_id, order.amount / 100, resp.razorpay_order_id);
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
    if (!catalogEl || !regEl) return;
    wireCatalog();
    wireCart();
    payBtn.addEventListener("click", pay);
    formEl.addEventListener("submit", function (e) { e.preventDefault(); pay(); });
    renderCart();
    if (isClosed()) { payBtn.disabled = true; payBtn.textContent = "Registrations closed"; showMsg("err", "Registrations for Talent Utsav 2026 are closed."); }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
