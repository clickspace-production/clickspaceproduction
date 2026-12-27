(()=>{
const views=[...document.querySelectorAll('.workspace-view')], buttons=[...document.querySelectorAll('[data-view]')];
const titles={overview:'Studio Overview',bookings:'Bookings',website:'Website Editor',billing:'Billing History','reports-view':'Reports & Exports'};
function show(key){if(!titles[key])key='overview';views.forEach(v=>v.hidden=v.id!=='view-'+key);buttons.forEach(b=>{b.classList.toggle('active',b.dataset.view===key);b.setAttribute('aria-pressed',String(b.dataset.view===key))});document.querySelector('main h1').textContent=titles[key];window.scrollTo(0,0)}
buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));show('overview');
const groups={'Homepage & About':[], 'Services':[], 'Packages & Pricing':[], 'FAQ':[], 'Navigation & Footer':[], 'Contact & Social':[], 'Privacy Policy':[], 'Terms & Conditions':[], 'Cancellation & Refund':[]};
const serviceNames=['Wedding Coverage','Photography','Films & Cinematography','Digital Content','Post-Production','Creative Designing'];
const root=document.getElementById('content-fields'),tabs=document.getElementById('editor-tabs');
for(const label of [...root.children]){const input=label.querySelector('input,textarea');const k=input.name;let group='Homepage & About',name=label.firstChild.textContent;
if(/^service/.test(k)){group='Services';if(k!=='servicesHeading')name=serviceNames[Number(k.match(/\d+$/)[0])]+' — Description'}
else if(/^(price|Essential|Signature|Luxury)/.test(k))group='Packages & Pricing';
else if(/^faq/.test(k)){group='FAQ';name=k==='faqHeading'?'Section Heading':`FAQ ${Number(k.match(/\d+$/)[0])+1} — ${k.includes('Question')?'Question':'Answer'}`}
else if(/^(navigation|footer)/.test(k)){group='Navigation & Footer';name=k.startsWith('navigation')?['Services Link','Work Link','About Link','Contact Link'][Number(k.slice(-1))]:({'footerText0':'Tagline','footerText1':'Studio Credit','footerText4':'Social Heading'}[k]||name)}
else if(/^(contact|studioAddress|phone|whatsapp|instagram|facebook)/.test(k)){group='Contact & Social';name=({contactHeading:'Contact Heading',contactPanelHeading:'Panel Heading',contactPanelIntro:'Brand Introduction',contactEmail:'Email Address (optional)',contactHours:'Business Hours',contactStep1:'Enquiry Description',contactStep2:'Consultation Description',contactStep3:'Confirmation Description',contactTagline:'Panel Tagline',phone:'Telephone Link (tel:)',whatsapp:'WhatsApp URL',instagram:'Instagram URL',facebook:'Facebook URL'})[k]||name}
else if(/^(privacy|terms|cancellation)Text/.test(k)){group=k.startsWith('privacy')?'Privacy Policy':k.startsWith('terms')?'Terms & Conditions':'Cancellation & Refund';const n=Number(k.match(/\d+$/)[0]);name=['Page Eyebrow','Page Title','Studio Credit','Last Updated'][n]||`Content Block ${n-3}`;label.classList.add('full');}
label.firstChild.textContent=name;input.rows=input.value.length>180?5:input.value.length>70?3:2;groups[group].push(label)}
function selectGroup(key){for(const [name,labels] of Object.entries(groups))for(const label of labels)label.hidden=name!==key;for(const b of tabs.children){b.classList.toggle('active',b.textContent===key);b.setAttribute('aria-pressed',String(b.textContent===key))}}
for(const key of Object.keys(groups)){if(!groups[key].length)continue;const b=document.createElement('button');b.type='button';b.textContent=key;b.addEventListener('click',()=>selectGroup(key));tabs.append(b)}selectGroup(Object.keys(groups)[0]);
})();
