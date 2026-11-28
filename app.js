const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const dialog = $('#content-dialog');
const dialogBody = $('#dialog-body');
let returnFocus;
let toastTimeout;
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function showDialog(html) {
  closeMenu(false);
  if (!dialog.open) returnFocus = document.activeElement;
  dialogBody.innerHTML = '<div class="dialog-brand"><img src="assets/brand-logo.png" alt="" width="42" height="42"><span>Pinoy Care <small>Filipino domestic service · España</small></span></div>' + html;
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('overlay-open');
  dialog.scrollTop = 0;
  requestAnimationFrame(() => ($('input:not([type=checkbox]), select, textarea',dialogBody) || $('.dialog-close')).focus({preventScroll:true}));
}
function closeDialog() { dialog.close(); }
$('.dialog-close').addEventListener('click', closeDialog);
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(); } });
dialog.addEventListener('close', () => { document.body.classList.remove('overlay-open'); returnFocus?.focus({preventScroll:true}); });
function toast(message) { clearTimeout(toastTimeout); const el=$('.toast');el.textContent=message;el.classList.add('show');toastTimeout=setTimeout(() => el.classList.remove('show'),3200); }
const menu = $('#menu-panel');
const menuButton = $('.menu-toggle');
function closeMenu(restore = true) { if(!menu.classList.contains('open')) return;menu.classList.remove('open');menu.inert=true;$('.menu-backdrop').hidden=true;menuButton.setAttribute('aria-expanded','false');document.body.classList.remove('overlay-open');if(restore)menuButton.focus(); }
menuButton.addEventListener('click', () => { menu.classList.add('open');menu.inert=false;$('.menu-backdrop').hidden=false;menuButton.setAttribute('aria-expanded','true');document.body.classList.add('overlay-open');$('.menu-close').focus(); });
$('.menu-close').addEventListener('click',()=>closeMenu());
$('.menu-backdrop').addEventListener('click',()=>closeMenu());
menu.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))closeMenu(false);});
document.addEventListener('keydown', e => { if(!menu.classList.contains('open'))return;if(e.key==='Escape')closeMenu();if(e.key==='Tab'){const elements=$$('a,button',menu);const first=elements[0],last=elements.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}} });
$('.back-to-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
window.addEventListener('scroll',()=>$('.back-to-top').classList.toggle('visible',window.scrollY>600),{passive:true});
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.body.classList.add('motion-ready');
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');revealObserver.unobserve(entry.target);}}),{threshold:.08});
  $$('.reveal').forEach(el=>revealObserver.observe(el));
  const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){$$('.desktop-nav .nav-link').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${entry.target.id}`));}}),{rootMargin:'-15% 0px -65% 0px'});
  $$('main section[id]').forEach(el=>navObserver.observe(el));
}
$$('.accordions details').forEach(details=>details.addEventListener('toggle',()=>{if(details.open)$$('.accordions details').forEach(other=>{if(other!==details)other.open=false;});}));
const testimonials=[
  {name:'Filipino warmth',initials:'PC',text:'A warm welcome starts at home. Pinoy Care brings a Filipino spirit of care to the spaces where your everyday life happens.'},
  {name:'Thoughtful details',initials:'PC',text:'The little things matter: a fresh bedroom, a welcoming kitchen, and a space that feels like yours. Thoughtful care is at the heart of the Pinoy Care approach.'},
  {name:'Your everyday routine',initials:'PC',text:'Your home has its own rhythm. Tell Pinoy Care what matters to you, and explore a cleaning routine that makes room for the moments you enjoy.'}
];
let currentSlide=0;
function showSlide(index){currentSlide=index;const t=testimonials[index];$('.testimonial-text').textContent=t.text;$('.testimonial-name').textContent=t.name;$('.avatar').textContent=t.initials;$$('[data-slide]').forEach((el,i)=>{el.classList.toggle('selected',i===index);el.setAttribute('aria-pressed',String(i===index));});}
showSlide(0);
let slideTimer;
function startSlides(){clearInterval(slideTimer);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)slideTimer=setInterval(()=>{if(!document.hidden&&!dialog.open)showSlide((currentSlide+1)%testimonials.length);},7000);}
startSlides();
$('#testimonials').addEventListener('mouseenter',()=>clearInterval(slideTimer));
$('#testimonials').addEventListener('mouseleave',startSlides);
$('#testimonials').addEventListener('focusin',()=>clearInterval(slideTimer));
$('#testimonials').addEventListener('focusout',startSlides);
const services={
  'Spring cleaning':['Refresh living spaces and bedrooms','Clean kitchen and bathroom surfaces','Dust accessible furniture and fixtures','Vacuum carpets and mop floors'],
  'Partial cleaning':['Focus on the rooms you choose','Discuss your priorities before cleaning','Care for frequently used surfaces','Choose a one-time visit or a regular routine'],
  'Window washing':['Clean accessible interior glass','Wipe window frames and sills','Discuss access and surface requirements','Let more light into your everyday spaces'],
  'Bedroom cleaning':['Dust furniture and accessible surfaces','Clean mirrors and glass surfaces','Vacuum carpets and mop floors','Tidy the room and empty waste bins'],
  'Apartment cleaning':['Dust and clean living spaces','Clean kitchen surfaces and appliances','Refresh bathrooms and bedrooms','Vacuum and mop floors'],
  'Bathroom cleaning':['Clean and sanitize the toilet','Wash the bath, shower, and basin','Polish mirrors and fixtures','Clean tiled surfaces and floors'],
  'Kitchen cleaning':['Clean counters and work surfaces','Wipe down appliance exteriors','Clean the sink and taps','Vacuum and mop the floor']
};
function servicePage(name){const list=services[name]||services['Apartment cleaning'];showDialog(`<p class="eyebrow">Pinoy Care services</p><h2>${escapeHTML(name)}</h2><p>A little Filipino warmth. A home cared for with Pinoy Care.</p><ul class="check-list">${list.map(item=>`<li>${item}</li>`).join('')}</ul><p>Choose a one-time visit or enjoy regular home cleaning with weekly, biweekly, or triweekly options.</p><button class="button" data-book="${escapeHTML(name)}">Get Started</button>`);}
function bookingForm(plan='',checkout=false){
  const options=['General enquiry','Spring cleaning','Partial cleaning','Window washing','Bedroom cleaning','Apartment cleaning','Bathroom cleaning','Kitchen cleaning','1 room — $20.00 / month','2 rooms — $40.00 / month','3–4 rooms — $60.00 / month'];
  if(plan&&!options.includes(plan))options.push(plan);
  showDialog(`<p class="eyebrow">${checkout?'Checkout':'Talk to Pinoy Care'}</p><h2>${checkout?'Complete your order':'A happier home starts here'}</h2><p>${checkout?'Review your details to prepare your order.':'Tell Pinoy Care about your home, your priorities, and your preferred date.'}</p><form id="booking-form" data-checkout="${checkout}"><div class="form-grid"><label class="field">Your name<input name="name" autocomplete="name" required maxlength="100" placeholder="Name"></label><label class="field">Email address<input name="email" type="email" autocomplete="email" required placeholder="Email"></label><label class="field">Phone number<input name="phone" type="tel" autocomplete="tel" placeholder="Phone"></label><label class="field">Preferred date<input name="date" type="date" min="${new Date().toLocaleDateString('en-CA')}" required></label><label class="field full">${checkout?'Order':'Cleaning service'}<select name="service">${options.map(option=>`<option ${option===(plan||'General enquiry')?'selected':''}>${escapeHTML(option)}</option>`).join('')}</select></label><label class="field full">Your message<textarea name="message" placeholder="Tell us a little about your home…" maxlength="2000"></textarea></label></div><label class="consent"><input type="checkbox" required> I understand this preview prepares my request locally.</label><button class="button" type="submit">${checkout?'Prepare Order':'Send Message'}</button><p class="form-note">Frontend demonstration. This form prepares your request locally; no message or payment is sent.</p></form>`);
}
const pages={
  process:{eyebrow:'The Pinoy Care touch',title:'Our cleaning process',body:'<p>A little Pinoy Care, in three simple steps.</p><ol><li><strong>Contact us.</strong> Choose a cleaning service and tell us about your home.</li><li><strong>Describe your needs.</strong> Select a convenient date and a one-time or recurring plan.</li><li><strong>Enjoy your time.</strong> Leave the cleaning to the professionals.</li></ol><button class="button" data-book="">Get Started</button>'},
  team:{eyebrow:'Who we are',title:'Our team',body:'<p>Pinoy Care is built around Filipino warmth and attention to the details that make a home feel cared for.</p><h3>The Pinoy Care approach</h3><p>Thoughtful cleaning. Personal attention. Your everyday routine.</p><p>Enjoy regular home cleaning: weekly, biweekly, or triweekly options!</p><button class="button" data-book="">Get in Touch</button>'}
};
const articles=[
  {title:'A fresh home, the Pinoy Care way',image:'lady-blog-1',body:'With Pinoy Care, a fresh, clean home leaves more room for the things you enjoy. A regular cleaning routine helps keep rooms comfortable and surfaces looking their best.',items:['Keep everyday cleaning supplies within easy reach.','Work from the top of a room down to the floor.','Choose a regular cleaning schedule that fits your home.']},
  {title:'Little details. A happier home.',image:'lady-blog-2',body:'At Pinoy Care, we know every home has different cleaning needs. From the bedroom to the kitchen, a careful approach helps make every space feel refreshed.',items:['Dust accessible furniture and surfaces.','Give kitchens and bathrooms extra attention.','Finish with a thorough vacuum and mop.']},
  {title:'Find a routine that cares for you',image:'lady-blog-3',body:'Explore a Pinoy Care cleaning schedule that works for your home and your everyday routine.',items:['A weekly clean for busy households.','A biweekly refresh to stay on top of dust.','A triweekly visit for lighter maintenance.','A one-time deep clean for a fresh start.','A focused kitchen or bathroom clean.']}
];
function showArticle(index){const a=articles[index];showDialog(`<p class="eyebrow">Pinoy Care journal · ${23-index} March 2026</p><h2>${a.title}</h2><img class="dialog-hero" src="assets/${a.image}.jpg" alt="Professional home cleaning"><p>${a.body}</p><ul>${a.items.map(item=>`<li>${item}</li>`).join('')}</ul><button class="button" data-book="">Discover our services</button>`);}
const products=[{id:1,name:'Pinoy Care · Everyday Clean',price:12},{id:2,name:'Pinoy Care · Bathroom Fresh',price:15},{id:3,name:'Pinoy Care · Kitchen Shine',price:14}];
function readStorage(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}}
let cart=readStorage('qlean-cart',[]).filter(item=>products.some(p=>p.id===item.id)&&Number.isInteger(item.quantity)&&item.quantity>0&&item.quantity<100);
let wishlist=readStorage('qlean-wishlist',[]).filter(id=>products.some(p=>p.id===id));
function saveShop(){try{localStorage.setItem('qlean-cart',JSON.stringify(cart));localStorage.setItem('qlean-wishlist',JSON.stringify(wishlist));}catch{}$('.cart-count').textContent=cart.reduce((sum,item)=>sum+item.quantity,0);}
saveShop();
function productHTML(p){return `<article class="product"><button class="wishlist-button" data-favorite="${p.id}" aria-label="${wishlist.includes(p.id)?'Remove from':'Add to'} wishlist" aria-pressed="${wishlist.includes(p.id)}">${wishlist.includes(p.id)?'♥':'♡'}</button><div class="product-art" aria-hidden="true"><div class="bottle"></div></div><h3>${p.name}</h3><p>$${p.price.toFixed(2)}</p><button class="button" data-add="${p.id}">Add to Cart</button></article>`;}
function showShop(wish=false){showDialog(`<p class="eyebrow">${wish?'Your favorites':'Pinoy Care essentials'}</p><h2>${wish?'Your wishlist':'Cleaning essentials'}</h2><p>A little Pinoy Care for your everyday cleaning routine.</p><div class="shop-grid">${products.filter(p=>!wish||wishlist.includes(p.id)).map(productHTML).join('')||'<p>Your wishlist is empty. Save your favorite cleaning products from the store.</p>'}</div><button class="button" data-cart>View Cart</button>${wish?'<button class="text-button" data-shop style="margin-left:20px">Continue Shopping</button>':''}<p class="form-note">Illustrative products for this frontend demo.</p>`);}
function showCart(){showDialog(`<p class="eyebrow">Pinoy Care essentials</p><h2>Your shopping cart</h2>${cart.length?cart.map(item=>{const p=products.find(p=>p.id===item.id);return `<div class="cart-row"><div><h3>${p.name}</h3><p>$${p.price.toFixed(2)} each</p><button class="text-button" data-remove="${p.id}">Remove</button></div><div class="quantity"><button data-quantity="${p.id}" data-delta="-1" aria-label="Decrease ${p.name} quantity">−</button><span>${item.quantity}</span><button data-quantity="${p.id}" data-delta="1" aria-label="Increase ${p.name} quantity" ${item.quantity>=99?'disabled':''}>+</button></div><strong>$${(p.price*item.quantity).toFixed(2)}</strong></div>`;}).join('')+`<div class="cart-total"><span>Total</span><span>$${cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0).toFixed(2)}</span></div><button class="button" data-checkout>Proceed to Checkout</button>`:'<p>Your cart is currently empty.</p><button class="button" data-shop>Continue Shopping</button>'}`);}
const searchSections=[{title:'Home cleaning services',description:'Bedroom, apartment, bathroom, and kitchen cleaning',id:'services'},{title:'About us',description:'Filipino domestic service · España',id:'about'},{title:'Cleaning prices',description:'Request cleaning prices tailored to your home',id:'pricing'},{title:'Frequently asked questions',description:'Our cleaning services and recurring schedules',id:'faq'},{title:'The Pinoy Care approach',description:'Filipino warmth and thoughtful details',id:'clients'},{title:'The heart of Pinoy Care',description:'Care that feels like home',id:'testimonials'},{title:'Pinoy Care home journal',description:'Cleaning news and articles',id:'blog'},{title:'Talk to Pinoy Care',description:'Talk to Pinoy Care about your home',id:'contact'}];
function searchResults(query=''){const results=searchSections.filter(p=>(p.title+' '+p.description).toLowerCase().includes(query.toLowerCase()));$('.search-results').innerHTML=results.length?results.map(p=>`<a class="search-result" href="#${p.id}" data-search-result>${p.title}<small>${p.description}</small></a>`).join(''):'<p>No results found. Try “cleaning”, “pricing”, or “contact”.</p>';}
document.addEventListener('click',e=>{
  const target=e.target.closest('a,button');if(!target)return;
  if(target.hasAttribute('data-book')){e.preventDefault();bookingForm(target.dataset.book);}
  else if(target.hasAttribute('data-service')){e.preventDefault();servicePage(target.dataset.service);}
  else if(target.hasAttribute('data-page')){const p=pages[target.dataset.page];showDialog(`<p class="eyebrow">${p.eyebrow}</p><h2>${p.title}</h2>${p.body}`);}
  else if(target.hasAttribute('data-slide')){showSlide(Number(target.dataset.slide));}
  else if(target.hasAttribute('data-video')){showDialog('<p class="eyebrow">The Pinoy Care touch</p><h2>The best care for your home</h2><img class="dialog-hero" src="assets/lady-video.jpg" alt="A cleaner vacuuming upholstery"><p>From carpets and upholstery to kitchens and bathrooms, discover our professional home cleaning services.</p><button class="button" data-page="process">Our Process</button><p class="form-note">The reference video is unavailable in this local recreation.</p>');}
  else if(target.hasAttribute('data-article')){e.preventDefault();showArticle(Number(target.dataset.article));}
  else if(target.hasAttribute('data-articles')){showDialog(`<p class="eyebrow">Pinoy Care journal</p><h2>A little everyday care</h2>${articles.map((a,i)=>`<a class="search-result" href="#" data-article="${i}">${a.title}<small>Pinoy Care journal · ${23-i} March 2026</small></a>`).join('')}`);}
  else if(target.hasAttribute('data-search')){showDialog('<p class="eyebrow">Find your Pinoy Care</p><h2>Explore Pinoy Care</h2><label class="field">Search website<input class="search-field" id="site-search" type="search" placeholder="Type words and hit enter" autocomplete="off"></label><div class="search-results" aria-live="polite"></div>');searchResults();}
  else if(target.hasAttribute('data-search-result'))closeDialog();
  else if(target.hasAttribute('data-shop'))showShop();
  else if(target.hasAttribute('data-wishlist'))showShop(true);
  else if(target.hasAttribute('data-cart'))showCart();
  else if(target.hasAttribute('data-add')){const id=Number(target.dataset.add);const item=cart.find(item=>item.id===id);if(item&&item.quantity>=99){toast('Maximum quantity reached');return;}if(item)item.quantity++;else cart.push({id,quantity:1});saveShop();toast('A little Pinoy Care added to your cart');}
  else if(target.hasAttribute('data-favorite')){const id=Number(target.dataset.favorite);wishlist=wishlist.includes(id)?wishlist.filter(i=>i!==id):[...wishlist,id];saveShop();target.textContent=wishlist.includes(id)?'♥':'♡';target.setAttribute('aria-pressed',String(wishlist.includes(id)));target.setAttribute('aria-label',`${wishlist.includes(id)?'Remove from':'Add to'} wishlist`);}
  else if(target.hasAttribute('data-remove')){cart=cart.filter(item=>item.id!==Number(target.dataset.remove));saveShop();showCart();}
  else if(target.hasAttribute('data-quantity')){const item=cart.find(item=>item.id===Number(target.dataset.quantity));item.quantity+=Number(target.dataset.delta);cart=cart.filter(item=>item.quantity>0);saveShop();showCart();}
  else if(target.hasAttribute('data-checkout')){bookingForm('Product order',true);}
  else if(target.hasAttribute('data-download-request')){const content=target.dataset.downloadRequest;const url=URL.createObjectURL(new Blob([content],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='pinoy-care-request.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
});
document.addEventListener('input',e=>{if(e.target.id==='site-search')searchResults(e.target.value);});
document.addEventListener('submit',e=>{
  if(e.target.id!=='booking-form')return;e.preventDefault();
  const form=e.target;const data=new FormData(form);
  const text=`Pinoy Care — ${form.dataset.checkout==='true'?'Order':'Cleaning request'}\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone')}\nDate: ${data.get('date')}\nService: ${data.get('service')}\nMessage: ${data.get('message')}\n${form.dataset.checkout==='true'?`\nItems:\n${cart.map(item=>`${products.find(p=>p.id===item.id).name} × ${item.quantity}`).join('\n')}`:''}\n\nPrepared locally. No message, order, or payment has been sent.`;
  showDialog(`<div class="success-state"><div class="success-icon">✓</div><h2>Your Pinoy Care request is ready</h2><p>Thank you, ${escapeHTML(data.get('name'))}. Your details have been prepared locally. Download your request to keep a copy.</p><button class="button" data-download-request="${escapeHTML(text)}">Download Request</button><p class="form-note">No message, order, or payment has been sent.</p></div>`);
});

const heroSlides=[{image:'lady-hero',title:'Keeping your<br>home spotless',description:'A little Filipino warmth. Thoughtful cleaning for the place you call home.',alt:'A professional cleaner carefully wiping a kitchen surface'},{image:'lady-kitchen',title:'A fresh kitchen.<br>A happier home.',description:'Thoughtful care for the everyday spaces you love.',alt:'A cleaner caring for kitchen cabinets'},{image:'lady-floor',title:'Your home.<br>A little more care.',description:'Find a cleaning routine that fits around your life.',alt:'A cleaner wiping a living room floor'}];
$$('[data-hero-slide]').forEach(button=>button.addEventListener('click',()=>{const index=Number(button.dataset.heroSlide),slide=heroSlides[index];$('#lady-hero-photo').src='assets/'+slide.image+'.jpg';$('#lady-hero-photo').alt=slide.alt;$('#hero-heading').innerHTML=slide.title;$('#hero-description').textContent=slide.description;$$('[data-hero-slide]').forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',String(i===index));});}));
$('#inline-enquiry').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.target);const request='Pinoy Care — Home cleaning enquiry\n\nName: '+data.get('name')+'\nEmail: '+data.get('email')+'\nPhone: '+data.get('phone')+'\nSubject: '+data.get('subject')+'\nMessage: '+data.get('message')+'\n\nPrepared locally. No message has been sent.';showDialog('<div class="success-state"><div class="success-icon">✓</div><h2>Your Pinoy Care enquiry is ready</h2><p>Thank you, '+escapeHTML(data.get('name'))+'. Download a copy of your enquiry to keep your details.</p><button class="button" data-download-request="'+escapeHTML(request)+'">Download Enquiry</button><p class="form-note">No message has been sent.</p></div>');});
