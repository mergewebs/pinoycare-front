import {openCareDialog} from './navigation.js?v=20261207-modal';

// Bookmarked application links open the same modal as the application buttons.
function openLinkedApplication() {
  if (location.hash === '#application') {
    openCareDialog(document.querySelector('.jobs-apply-link'), new URLSearchParams(location.search).get('role'));
  }
}
window.addEventListener('hashchange', openLinkedApplication);
openLinkedApplication();

// Every role remains in the HTML for progressive listing enhancement.
const cards = [...document.querySelectorAll('[data-job-card]')];
const search = document.querySelector('.jobs-search');
const input = search.querySelector('input');
const pagination = document.querySelector('.jobs-pagination');
const listing = document.querySelector('#job-list');
const status = document.querySelector('#jobs-results');
const empty = document.querySelector('.jobs-empty');
const pageSize = 2;
const normalized = text => text.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function listingURL(query, page) {
  const url = new URL(location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  if (page > 1) url.searchParams.set('page', page);
  else url.searchParams.delete('page');
  url.hash = 'jobs';
  return url;
}

function render({scroll = false} = {}) {
  const params = new URLSearchParams(location.search);
  const query = (params.get('q') || '').trim().slice(0, 120);
  input.value = query;
  const words = normalized(query).split(/\s+/).filter(Boolean);
  const matches = cards.filter(card => words.every(word => normalized(card.textContent).includes(word)));
  const pages = Math.ceil(matches.length / pageSize);
  const requestedPage = Number(params.get('page'));
  const page = Math.min(Math.max(1, Number.isSafeInteger(requestedPage) ? requestedPage : 1), pages || 1);
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);
  cards.forEach(card => { card.hidden = !visible.includes(card); });
  empty.hidden = matches.length > 0;
  status.hidden = !query;
  status.textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'} for “${query}”`;
  document.querySelector('.jobs-search-clear').hidden = !query;
  pagination.replaceChildren();
  pagination.hidden = pages <= 1;

  const addLink = (number, label, name, className = '') => {
    const link = document.createElement('a');
    link.href = listingURL(query, number).href;
    link.textContent = label;
    link.setAttribute('aria-label', name);
    link.className = className;
    if (number === page) link.setAttribute('aria-current', 'page');
    pagination.append(link);
  };
  for (let number = 1; number <= pages; number++) addLink(number, String(number), `Page ${number}`);
  if (page < pages) addLink(page + 1, 'Next', 'Next page of cleaning work', 'jobs-page-next');
  if (scroll) {
    listing.focus({preventScroll:true});
    listing.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start'});
  }
}

function navigate(query, page = 1, scroll = false) {
  history.pushState(null, '', listingURL(query, page));
  render({scroll});
}

search.addEventListener('submit', event => {
  event.preventDefault();
  navigate(input.value.trim().slice(0, 120), 1, true);
});
// Clearing a native search input also restores the complete listing.
input.addEventListener('input', () => {
  if (!input.value && new URLSearchParams(location.search).has('q')) navigate('', 1);
});
document.querySelectorAll('.jobs-clear').forEach(button => button.addEventListener('click', () => {
  navigate('', 1);
  input.focus();
}));
function isPlainClick(event) {
  return !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
pagination.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || !isPlainClick(event)) return;
  event.preventDefault();
  const params = new URL(link.href).searchParams;
  navigate(params.get('q') || '', Number(params.get('page')) || 1, true);
});
document.querySelectorAll('[data-job-filter]').forEach(link => link.addEventListener('click', event => {
  if (!isPlainClick(event)) return;
  event.preventDefault();
  navigate(link.dataset.jobFilter, 1, true);
}));
window.addEventListener('popstate', () => render());
render();
