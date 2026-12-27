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
  button.disabled = true;
  button.textContent = 'Submitting…';
  result.textContent = '';
  try {
    const response = await fetch('/api/bookings', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
    const data = await response.json();
    if (!response.ok || !data.success || !data.booking_id) throw new Error(data.error || 'Unable to submit booking.');
    result.textContent = 'Booking request received. Booking ID: ' + data.booking_id + ' | Status: Pending. Please save your booking ID.';
    form.reset();
  } catch (error) {
    result.textContent = error.message === 'Failed to fetch' ? 'Connection interrupted. Contact ClickSpace before retrying to avoid duplicate requests.' : error.message;
  } finally {
    if (window.turnstile) window.turnstile.reset();
    button.disabled = false;
    button.textContent = 'Request booking ↗';
  }
});
button.disabled = false;
document.querySelector('.wedding-book').addEventListener('click', () => {form.elements.service.value = 'Wedding Coverage';});
document.querySelectorAll('.quote').forEach(a => a.addEventListener('click', () => {form.elements.service.value = 'Wedding Coverage'; form.elements.collection.value = a.dataset.package;}));

fetch('/api/content').then(r=>r.json()).then(d=>{if(d.intro)document.querySelector('.hero .intro').textContent=d.intro;const about=document.querySelector('.about p:not(.eyebrow)');if(d.about&&about)about.textContent=d.about;document.querySelectorAll('.collection-grid article').forEach(a=>{const k=a.querySelector('h4').textContent;if(d[k])a.querySelector('p').textContent=d[k];if(d['price'+k]){const p=document.createElement('p');p.className='price';p.textContent=d['price'+k];a.querySelector('h4').after(p)}})}).catch(()=>{});
