import {$, $$} from './navigation.js?v=20261207-modal';

// The home carousel is only initialized on the home page.
if ($('.lady-hero')) {
const heroSlides=[
  {images:['lady-hero','lady-contact'],title:'Keeping your<br>home spotless',description:'A little Filipino warmth. Thoughtful cleaning for the place you call home.',alts:['A professional cleaner carefully wiping a windowsill','A smiling cleaner holding a basket of cleaning supplies']},
  {images:['lady-kitchen','lady-floor'],title:'A fresh kitchen.<br>A happier home.',description:'Thoughtful care for the everyday spaces you love.',alts:['A cleaner caring for kitchen cabinets','A cleaner wiping a living room floor']},
  {images:['lady-floor','lady-blog-1'],title:'Your home.<br>A little more care.',description:'Find a cleaning routine that fits around your life.',alts:['A cleaner wiping a living room floor','A cleaner vacuuming a bright living room']}
];
const hero=$('.lady-hero'),heroPhotos=[$('#lady-hero-photo'),$('#lady-hero-photo-secondary')];
const heroMotion=matchMedia('(prefers-reduced-motion: reduce)');
let currentHeroSlide=0,heroTimer;
const heroEase='cubic-bezier(.22,.75,.2,1)';
function heroTitleMarkup(title){return title.split('<br>').map(line=>'<span class="hero-title-line"><span>'+line+'</span></span>').join('');}
function clearHeroTransition(){
  hero.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
  $$('.hero-photo-outgoing,.hero-copy-outgoing',hero).forEach(element=>element.remove());
}
function removeAfterAnimation(element,animation){animation.finished.then(()=>element.remove(),()=>element.remove());}
function animateHeroCopy(){
  if(heroMotion.matches)return;
  const parts=[[$('.lady-hero-copy>.eyebrow'),0],...$$('#hero-heading .hero-title-line>span').map((line,i)=>[line,100+i*100]),[$('#hero-description'),300],[$('.hero-ctas'),400]];
  for(const [element,delay] of parts)element.animate([{opacity:0,transform:'translateX(36px)'},{opacity:1,transform:'translateX(0)'}],{duration:1200,delay,easing:heroEase,fill:'backwards'});
}
function animateHeroPhoto(photo,index){
  const fromTop=index===0;
  photo.animate([{clipPath:fromTop?'inset(0 0 100% 0)':'inset(100% 0 0 0)',transform:`translateY(${fromTop?'-8%':'8%'}) scale(1.035)`},{clipPath:'inset(0% 0 0 0)',transform:'translateY(0) scale(1)'}],{duration:2000,delay:index*160,easing:heroEase,fill:'backwards'});
}
// Reserve the tallest slide's text space at the current font size and viewport.
function measureHeroCopy(){
  for(const [element,content] of [[$('#hero-heading'),heroSlides.map(slide=>heroTitleMarkup(slide.title))],[$('#hero-description'),heroSlides.map(slide=>slide.description)]]){
    const measure=element.cloneNode(false);
    measure.removeAttribute('id');
    measure.setAttribute('aria-hidden','true');
    measure.style.cssText='position:absolute;visibility:hidden;pointer-events:none;min-height:0;height:auto;width:'+element.clientWidth+'px';
    element.parentElement.append(measure);
    let height=0;
    for(const html of content){measure.innerHTML=html;height=Math.max(height,measure.getBoundingClientRect().height);}
    measure.remove();
    element.style.minHeight=Math.ceil(height)+'px';
  }
}
function showHeroSlide(index){
  if(index===currentHeroSlide)return;
  clearHeroTransition();
  currentHeroSlide=index;
  const slide=heroSlides[index];
  heroPhotos.forEach((photo,i)=>{
    if(!heroMotion.matches){
      const outgoing=photo.cloneNode(false);
      outgoing.removeAttribute('id');
      outgoing.className='hero-photo-outgoing';
      outgoing.alt='';
      outgoing.setAttribute('aria-hidden','true');
      photo.parentElement.append(outgoing);
      const outgoingTransform=`translateY(${i===0?'3%':'-3%'}) scale(1.02)`;
      removeAfterAnimation(outgoing,outgoing.animate([{opacity:1,transform:'scale(1)'},{opacity:1,transform:outgoingTransform,offset:.8},{opacity:0,transform:outgoingTransform}],{duration:2000,delay:i*160,easing:heroEase,fill:'both'}));
    }
    photo.src='assets/'+slide.images[i]+'.jpg';
    photo.alt=slide.alts[i];
    if(!heroMotion.matches)animateHeroPhoto(photo,i);
  });
  if(!heroMotion.matches)for(const element of [$('#hero-heading'),$('#hero-description')]){
    const outgoing=element.cloneNode(true);
    outgoing.removeAttribute('id');
    outgoing.classList.add('hero-copy-outgoing');
    outgoing.setAttribute('aria-hidden','true');
    element.parentElement.append(outgoing);
    removeAfterAnimation(outgoing,outgoing.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(-24px)'}],{duration:600,easing:'ease-in',fill:'both'}));
  }
  $('#hero-heading').innerHTML=heroTitleMarkup(slide.title);
  $('#hero-description').textContent=slide.description;
  animateHeroCopy();
  $$('[data-hero-slide]').forEach((button,i)=>{button.classList.toggle('selected',i===index);button.setAttribute('aria-pressed',String(i===index));});
}
function scheduleHeroSlide(){
  clearInterval(heroTimer);
  heroTimer=setInterval(()=>showHeroSlide((currentHeroSlide+1)%heroSlides.length),8000);
}
function updateHeroMotion(){
  if(heroMotion.matches)clearHeroTransition();
}
$$('[data-hero-slide]').forEach(button=>button.addEventListener('click',()=>{showHeroSlide(Number(button.dataset.heroSlide));scheduleHeroSlide();}));
heroMotion.addEventListener('change',updateHeroMotion);
$('#hero-heading').innerHTML=heroTitleMarkup(heroSlides[0].title);
document.fonts.ready.then(measureHeroCopy);
window.addEventListener('resize',measureHeroCopy);
updateHeroMotion();
animateHeroCopy();
if(!heroMotion.matches)heroPhotos.forEach(animateHeroPhoto);
scheduleHeroSlide();
// Keep carousel images ready before visitors change slides.
for(const image of new Set(heroSlides.flatMap(slide=>slide.images))){const photo=new Image();photo.src='assets/'+image+'.jpg';}
// Keyboard navigation for the hero's service selector.
$('.hero-slide-dots').addEventListener('keydown',event=>{if(!event.target.matches('[data-hero-slide]')||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const buttons=$$('[data-hero-slide]');let index=buttons.indexOf(document.activeElement);index=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:buttons.length-1))%buttons.length;buttons[index].click();buttons[index].focus();});

}
