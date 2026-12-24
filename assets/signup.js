(()=>{
 /* ---------------------------------------------------------------
  * Sticker / Join flow.
  * Step 1-2: details + address (validated client-side).
  * Final submit: the address is sent to Inspire Talent Hub via
  * FormSubmit (no application server needed), then the visitor is
  * shown the fixed shipping contribution of Rs 47.50 and a secure
  * Razorpay payment.
  *
  * CONFIG — set RAZORPAY_BUTTON_ID to the Payment Button you create
  * in the Razorpay Dashboard (Payment Button, fixed amount Rs 47.50).
  * Dashboard -> Payment Button -> create -> copy the id (pl_XXXXXXXX).
  * While it is empty, the request is still captured and the visitor
  * is told a secure payment link will be emailed.
  * ------------------------------------------------------------- */
 const RAZORPAY_BUTTON_ID='';
 const ENDPOINT='https://formsubmit.co/ajax/info@inspiretalenthub.in';
 const CONTACT='info@inspiretalenthub.in';
 const AMOUNT='₹47.50';

 const form=document.querySelector('#sticker-form');if(!form)return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],make=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e;};
 const panels=$$('fieldset[data-step]',form);let step=0;
 function show(n){
  step=n;panels.forEach((p,i)=>p.hidden=i!==n);$$('.step-progress li').forEach((p,i)=>{p.classList.toggle('active',i<=n);i===n?p.setAttribute('aria-current','step'):p.removeAttribute('aria-current');});
  if(n===2){const review=$('#signup-review');review.replaceChildren();for(const [key,value] of new FormData(form)){if(key.startsWith('_')||['Consent','Competition updates'].includes(key))continue;review.append(make('dt','',key),make('dd','',value));}}
  const f=panels[n].querySelector('input,select,button');if(f)f.focus({preventScroll:true});form.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});
 }
 panels.forEach((p,i)=>p.hidden=i!==0);
 $$('[data-next]',form).forEach(b=>b.addEventListener('click',()=>{const fields=$$('input,select',panels[step]);if(fields.every(f=>f.reportValidity()))show(step+1);}));
 $$('[data-back]',form).forEach(b=>b.addEventListener('click',()=>show(step-1)));

 function paymentNode(){
  const wrap=make('div','sticker-payment');
  if(RAZORPAY_BUTTON_ID){
   wrap.append(make('p','','Your share is '+AMOUNT+' ($0.50). Pay it here through Razorpay, by card, UPI or net-banking. International cards work too.'));
   const payForm=document.createElement('form'),s=document.createElement('script');s.src='https://cdn.razorpay.com/static/widget/payment-button.js';s.async=true;s.setAttribute('data-payment_button_id',RAZORPAY_BUTTON_ID);payForm.append(s);wrap.append(payForm);
  }else{
   wrap.append(make('p','','Your share is '+AMOUNT+' ($0.50), and we’ll email a secure Razorpay link for it to the address you gave. Once it’s paid the stickers go in the post, and we’ll send tracking after they leave.'));
   const a=make('a','link','Ask for the payment link');a.href='mailto:'+CONTACT+'?subject='+encodeURIComponent('Sticker contribution – payment link request');wrap.append(a);
  }
  return wrap;
 }

 let sending=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(step!==2)return;
  const invalid=$$('input,select',form).find(f=>!f.validity.valid);
  if(invalid){show(panels.indexOf(invalid.closest('fieldset')));invalid.reportValidity();return;}
  if(sending)return;sending=true;
  const submitBtn=$('[type="submit"]',form),label=submitBtn?submitBtn.textContent:'';if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Sending…';}
  const status=$('.signup-status',form);status.textContent='Writing your label…';
  const data=new FormData(form);
  if(!data.get('_subject'))data.set('_subject','Inspire Talent Hub - sticker signup request');
  data.set('_captcha','false');data.set('Shipping contribution',AMOUNT);
  try{
   const res=await fetch(ENDPOINT,{method:'POST',body:data,headers:{'Accept':'application/json'}});
   let payload={};try{payload=await res.json();}catch(_){}
   if(!(res.ok&&(payload.success==='true'||payload.success===true||res.status<300)))throw new Error('submit failed');
   const done=make('div','signup-complete');done.tabIndex=-1;done.append(make('h2','','Got it. One small thing left.'),make('p','','Your request and address are with us.'),paymentNode());form.replaceWith(done);const bar=$('.step-progress');if(bar)bar.remove();done.focus({preventScroll:true});done.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});
  }catch(err){
   const a=make('a','',CONTACT);a.href='mailto:'+CONTACT+'?subject='+encodeURIComponent('Sticker signup request');status.replaceChildren('That didn’t send, but everything you typed is still here. Try again, or email ',a,'.');
   if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=label;}
   sending=false;
  }
 });
})();
