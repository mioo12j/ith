/* ith-success.js — fills the Talent Utsav payment-success page (success.html)
   from the order snapshot that ith-talents.js saves just before redirecting.
   The snapshot is moved from localStorage to sessionStorage, so a refresh in
   the same tab still shows the receipt but a later visit does not. */
(function () {
  function el(id) { return document.getElementById(id); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function set(id, v) { var n = el(id); if (n) n.textContent = (v == null || v === '') ? '—' : v; }
  function money(n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }

  // Copy Transaction ID
  var btn = el('scCopy');
  if (btn) btn.addEventListener('click', function () {
    var txn = ((el('scTxn') && el('scTxn').textContent) || '').trim();
    if (!txn || txn === '—' || txn === 'Not available') return;
    function done() { btn.textContent = 'Copied ✓'; btn.classList.add('is-done'); setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1600); }
    function fallback() { try { var ta = document.createElement('textarea'); ta.value = txn; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {} done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txn).then(done, fallback); else fallback();
  });

  var order = null, legacy = null;
  try {
    var raw = localStorage.getItem('mm_order');
    if (raw) { sessionStorage.setItem('mm_order', raw); localStorage.removeItem('mm_order'); }
    order = JSON.parse(sessionStorage.getItem('mm_order') || 'null');
    var id = localStorage.getItem('txn_id');
    if (id) legacy = { id: id, amt: localStorage.getItem('txn_amount'), ref: localStorage.getItem('txn_ref') };
    localStorage.removeItem('txn_id'); localStorage.removeItem('txn_amount'); localStorage.removeItem('txn_ref');
  } catch (e) {}

  if (!order) {
    set('scAmount', legacy && legacy.amt);
    set('scTxn', legacy ? legacy.id : 'Not available');
    set('scRef', legacy && legacy.ref);
    if (el('scOrderCard')) el('scOrderCard').hidden = true;
    if (el('scWhoCard')) el('scWhoCard').hidden = true;
    return;
  }

  set('scAmount', order.amountText || money(order.total));
  set('scTxn', order.txnId || 'Not available');
  set('scRef', order.txnRef);
  set('scMode', order.mode === 'school' ? 'School' : 'Individual');
  set('scName', order.name); set('scEmail', order.email); set('scPhone', order.phone);
  set('scSchool', order.school); set('scCity', order.city);

  var html = '';
  (order.items || []).forEach(function (it) {
    var unit = it.n !== 1 ? 'participants' : 'participant';
    html += '<div class="sc-item"><span>' + esc(it.name) + '<small>' + it.n + ' ' + unit + ' × ' + money(it.price) + '</small></span><b>' + money(it.sum) + '</b></div>';
  });
  if (el('scItems')) el('scItems').innerHTML = html || '<div class="sc-item"><span>Registration</span></div>';
  set('scSubtotal', money(order.subtotal));
  if (order.schoolCut > 0 && el('scSchoolRow')) { el('scSchoolRow').hidden = false; set('scSchoolCut', '−' + money(order.schoolCut)); }
  if (order.couponCut > 0 && el('scCouponRow')) { el('scCouponRow').hidden = false; set('scCouponTag', order.coupon); set('scCouponCut', '−' + money(order.couponCut)); }
  set('scGrand', money(order.total));
})();
