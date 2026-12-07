import {escapeHTML, workTypes, serviceOptions} from './site-data.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const dialog = $('#content-dialog');
const dialogBody = $('#dialog-body');
const menu = $('#menu-panel');
const menuButton = $('.menu-toggle');
let returnFocus;

function closeMenu(restore = true) {
  if (!menu.classList.contains('open')) return;
  menu.classList.remove('open');
  menu.inert = true;
  $('.menu-backdrop').hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('overlay-open');
  if (restore) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  menu.classList.add('open');
  menu.inert = false;
  $('.menu-backdrop').hidden = false;
  menuButton.setAttribute('aria-expanded', 'true');
  document.body.classList.add('overlay-open');
  $('.menu-close').focus();
});
$('.menu-close').addEventListener('click', () => closeMenu());
$('.menu-backdrop').addEventListener('click', () => closeMenu());
menu.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(false); });
document.addEventListener('keydown', event => {
  if (!menu.classList.contains('open')) return;
  if (event.key === 'Escape') closeMenu();
  if (event.key !== 'Tab') return;
  const elements = $$('a,button', menu), first = elements[0], last = elements.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

// Reuse the same form dialog for the home care choices and Jobs applications.
export function openCareDialog(trigger, selectedRole) {
  const cleaner = trigger.dataset.careDialog === 'cleaner';
  const source = cleaner ? $('#inline-enquiry') : $('#care-application-template')?.content.querySelector('form');
  if (!source) return false;
  const form = source.cloneNode(true);
  form.reset();
  if (cleaner) {
    form.id = 'modal-enquiry';
    const grid = document.createElement('div');
    grid.className = 'form-grid';
    $$('label', form).forEach(label => {
      label.className = label.querySelector('textarea') ? 'field full' : 'field';
      const icon = $('span[aria-hidden]', label);
      if (icon) {
        icon.removeAttribute('aria-hidden');
        icon.textContent = $('input, textarea', label).getAttribute('aria-label');
      }
      grid.append(label);
    });
    form.prepend(grid);
    $('[name=service]', form).value = 'Regular cleaning';
    $('[type=date]', form).min = date;
    $('[type=submit]', form).textContent = 'Prepare My Enquiry';
  } else {
    form.id = 'modal-job-form';
    if (workTypes.includes(selectedRole)) $('[name=role]', form).value = selectedRole;
  }
  returnFocus = trigger;
  dialogBody.innerHTML = cleaner
    ? '<p class="eyebrow">Care for your home</p><h2 id="dialog-title" tabindex="-1">Find a cleaner</h2><p>Tell us about your home and the cleaning you need.</p>'
    : `<h2 id="dialog-title" tabindex="-1">${document.body.dataset.page === 'jobs' ? 'Apply for cleaning work' : 'Find work'}</h2><p>Share your experience, location, and availability.</p>`;
  dialogBody.append(form);
  dialog.showModal();
  document.body.classList.add('overlay-open');
  dialogBody.scrollTop = 0;
  $('#dialog-title').focus({preventScroll:true});
  return true;
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-care-dialog]');
  if (!trigger || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const selectedRole = trigger.href ? new URL(trigger.href).searchParams.get('role') : null;
  if (openCareDialog(trigger, selectedRole)) event.preventDefault();
});

function showConfirmation(title, name, request, kind) {
  closeMenu(false);
  if (!dialog.open) returnFocus = document.activeElement;
  dialogBody.innerHTML = `<div class="success-state"><div class="success-icon" aria-hidden="true">✓</div><h2 id="dialog-title" tabindex="-1">${escapeHTML(title)}</h2><p>Thank you, ${escapeHTML(name)}. Download a copy to keep your details.</p><button class="button" data-download-request="${escapeHTML(request)}" data-download-kind="${kind}">Download ${kind}</button><p class="form-note">Your details were prepared locally. No message or application has been sent.</p></div>`;
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('overlay-open');
  $('#dialog-title').focus();
}
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('overlay-open');
  returnFocus?.focus({preventScroll:true});
});

document.addEventListener('click', event => {
  const target = event.target.closest('[data-download-request]');
  if (!target) return;
  const url = URL.createObjectURL(new Blob([target.dataset.downloadRequest], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'filipino-care-' + target.dataset.downloadKind.toLowerCase() + '.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const params = new URLSearchParams(location.search);
$$('[data-enquiry-card]').forEach(card => {
  const choice = $('[data-enquiry-choice]', card);
  const cleanerPanel = $('[data-cleaner-panel]', card);
  const workPanel = $('[data-work-panel]', card);
  const updateIntent = () => {
    const work = $('input:checked', choice).value === 'work';
    cleanerPanel.hidden = work;
    workPanel.hidden = !work;
  };
  choice.addEventListener('change', updateIntent);
  updateIntent();
});
const service = params.get('service');
if ($('#inline-enquiry [name=service]') && serviceOptions.includes(service)) $('#inline-enquiry [name=service]').value = service;
const today = new Date();
const date = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
$$('input[type="date"]').forEach(input => { input.min = date; });

document.addEventListener('submit', event => {
  const form = event.target;
  if (!['job-form', 'inline-enquiry', 'modal-job-form', 'modal-enquiry'].includes(form.id)) return;
  event.preventDefault();
  const data = new FormData(form);
  if (['job-form', 'modal-job-form'].includes(form.id)) {
    const request = `Filipino Care — Cleaning work enquiry\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone')}\nCity or area: ${data.get('city')}\nType of work: ${data.get('role')}\nExperience: ${data.get('experience')}\nAvailability: ${data.get('availability')}\n\nPrepared locally. No application has been sent.`;
    showConfirmation('Your application is ready', data.get('name'), request, 'Application');
  } else {
    const request = `Filipino Care — Home cleaning enquiry\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone')}\nSubject: ${data.get('subject')}\nService: ${data.get('service')}\nPreferred date: ${data.get('date')}\nMessage: ${data.get('message')}\n\nPrepared locally. No message has been sent.`;
    showConfirmation('Your Filipino Care enquiry is ready', data.get('name'), request, 'Enquiry');
  }
});

$('.back-to-top').addEventListener('click', () => window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}));
let scrollQueued = false;
function updateReadingState() {
  const available = document.documentElement.scrollHeight - innerHeight;
  $('.reading-progress').style.transform = `scaleX(${available > 0 ? Math.min(1, Math.max(0, scrollY / available)) : 0})`;
  $('.site-header').classList.toggle('has-scrolled', scrollY > 40);
  $('.back-to-top').classList.toggle('visible', scrollY > 600);
  const mobile = $('.mobile-enquiry');
  const enquiry = $('#enquiry');
  const visible = document.body.dataset.page === 'index' && scrollY > 500 && (!enquiry || enquiry.getBoundingClientRect().top > innerHeight * .8);
  mobile.classList.toggle('visible', visible);
  mobile.inert = !visible;
  scrollQueued = false;
}
window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateReadingState); } }, {passive:true});
window.addEventListener('resize', updateReadingState);
updateReadingState();
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in-view');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) entry.target.animate([{opacity:0, transform:'translateY(22px)'}, {opacity:1, transform:'translateY(0)'}], {duration:650, easing:'cubic-bezier(.2,.7,.2,1)', fill:'backwards'});
    observer.unobserve(entry.target);
  }), {threshold:.08});
  $$('.reveal').forEach(element => observer.observe(element));
}
