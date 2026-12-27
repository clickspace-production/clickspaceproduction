const menu = document.querySelector('#menu'), nav = document.querySelector('#nav');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));
const form = document.querySelector('#booking');
const button = form.querySelector('button[type=submit]');
const result = document.querySelector('#booking-result');
const today = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);
form.elements.date.min = today();
let requestId = crypto.randomUUID();
let previousDetails = null;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (button.disabled) return;
  const d = new FormData(form);
  const token = d.get('cf-turnstile-response');
  if (!token) { result.textContent = 'Please complete security verification.'; return; }
  const collection = d.get('collection');
  const payload = {
    customer_name: d.get('name'), mobile: d.get('mobile'), email: d.get('email'),
    service: d.get('service'), event_date: d.get('date'), location: d.get('location'),
    budget: d.get('budget'), requirements: (collection ? 'Wedding collection: ' + collection + '\n' : '') + d.get('details'),
    turnstile_token: token
  };
  const fingerprint = JSON.stringify({...payload, turnstile_token: undefined});
  if (previousDetails !== null && previousDetails !== fingerprint) requestId = crypto.randomUUID();
  previousDetails = fingerprint;
  payload.request_id = requestId;
  button.disabled = true;
  button.textContent = 'Submitting…';
  result.textContent = 'Submitting your request securely…';
  result.dataset.state = 'loading';
  try {
    const response = await fetch('/api/bookings', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
    const data = await response.json();
    if (!response.ok || !data.success || !data.booking_id) throw new Error(data.error || 'Unable to submit booking.');
    result.dataset.state = 'success';
    result.textContent = 'Request received successfully. Booking ID: ' + data.booking_id + ' · Status: Pending. Our team must confirm availability.';
    const copy = document.createElement('button'); copy.type='button'; copy.textContent='Copy Booking ID';
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(data.booking_id);copy.textContent='Copied';}catch{copy.textContent='Select and copy the ID above';}};
    const contact=document.createElement('a'); contact.href='https://wa.me/917007517658?text='+encodeURIComponent('Hello ClickSpace, I would like to follow up on booking '+data.booking_id); contact.textContent='Follow Up on WhatsApp';
    result.append(document.createElement('br'),copy,contact);
    form.reset();
    requestId = crypto.randomUUID(); previousDetails = null;
  } catch (error) {
    result.dataset.state = 'error';
    result.textContent = error.message === 'Failed to fetch' ? 'Connection interrupted. Retry with the same details and security verification.' : error.message;
  } finally {
    if (window.turnstile) window.turnstile.reset();
    button.disabled = false;
    button.textContent = 'Request Booking ↗';
  }
});
button.disabled = false;
document.querySelector('.wedding-book').addEventListener('click', () => {form.elements.service.value = 'Wedding Coverage';});
document.querySelectorAll('.quote').forEach(a => a.addEventListener('click', () => {form.elements.service.value = 'Wedding Coverage'; form.elements.collection.value = a.dataset.package;}));

fetch('/api/content').then(r=>r.json()).then(d=>{if(d.intro)document.querySelector('.hero .intro').textContent=d.intro;const about=document.querySelector('.about p:not(.eyebrow)');if(d.about&&about)about.textContent=d.about;document.querySelectorAll('.collection-grid article').forEach(a=>{const k=a.querySelector('h4').textContent;if(d[k])a.querySelector('p').textContent=d[k];if(d['price'+k]){const p=document.createElement('p');p.className='price';p.textContent=d['price'+k];a.querySelector('h4').after(p)}})}).catch(()=>{});
