import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir, access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {generatePages} from './pages.mjs';
import {laundryServices, slug} from '../site-data.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = await generatePages();
const pages = new Map(await Promise.all(files.map(async file => [file, await readFile(path.join(root, file), 'utf8')])));

test('Only Home, Our Services, Jobs, and Contact exist as pages', async () => {
  assert.deepEqual(files, ['index.html', 'services.html', 'jobs.html', 'contact.html']);
  assert.deepEqual((await readdir(root)).filter(file => file.endsWith('.html')).sort(), [...files].sort());
  const titles = new Set();
  for (const [file, html] of pages) {
    assert.match(html, /^<!doctype html>/i, file);
    assert.equal([...html.matchAll(/<main\b/g)].length, 1, file);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, file);
    assert.match(html, /<meta name="description" content="[^"]+">/, file);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert(!titles.has(title), `Duplicate title in ${file}`);
    titles.add(title);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, `Duplicate IDs in ${file}`);
    assert(!/\bdata-(?:book|job|service|shop|cart|wishlist)(?:[\s=>])/.test(html), file);
  }
});

test('All local links target the four retained pages and all assets and fragments exist', async () => {
  const checked = new Set();
  for (const [file, html] of pages) {
    for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(match[1].replaceAll('&amp;', '&'), `https://local.test/${file}`);
      if (url.origin !== 'https://local.test') continue;
      const target = decodeURIComponent(url.pathname.slice(1));
      if (target.endsWith('.html')) assert(pages.has(target), `${file}: unexpected page ${target}`);
      if (!checked.has(target)) { await access(path.join(root, target)); checked.add(target); }
      if (url.hash) assert.match(pages.get(target) || '', new RegExp(`\\bid="${url.hash.slice(1)}"`), `${file}: broken fragment ${match[1]}`);
    }
  }
});

test('Service details, contact enquiries, and job applications stay within the retained pages', () => {
  for (const {name} of laundryServices) {
    const html = pages.get('services.html');
    assert(html.includes(`id="${slug(name)}"`), name);
    assert(html.includes(`contact.html?service=${encodeURIComponent(name)}#enquiry`), name);
  }
  assert.equal([...pages.get('services.html').matchAll(/class="services-entry"/g)].length, 6);
  assert.doesNotMatch(pages.get('services.html'), /services-video|data-service-video/);
  assert.match(pages.get('services.html'), /everything you wear/);
  assert.match(pages.get('jobs.html'), /jobs\.html\?role=Home%20cleaning#application/);
  assert.match(pages.get('jobs.html'), /<template id="care-application-template"><form id="modal-job-form">/);
  assert.doesNotMatch(pages.get('jobs.html'), /jobs-application|id="job-form"|application-heading/);
  assert.match(pages.get('jobs.html'), /class="jobs-apply-link"[^>]*data-care-dialog="work"/);
  assert.match(pages.get('contact.html'), /<form id="inline-enquiry">/);
  assert.match(pages.get('contact.html'), /<select name="service">/);
});

test('Desktop, mobile, and footer navigation contain Home, Our Services, and Contact', () => {
  for (const [file, html] of pages) {
    for (const pattern of [/<nav class="desktop-nav"[\s\S]*?<\/nav>/, /<nav aria-label="All pages">[\s\S]*?<\/nav>/, /<nav aria-label="Footer navigation">[\s\S]*?<\/nav>/]) {
      const nav = html.match(pattern)[0];
      assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ['index.html', 'services.html', 'contact.html'], file);
      assert.equal([...nav.matchAll(/aria-current="page"/g)].length, file === 'jobs.html' ? 0 : 1, file);
    }
    assert.doesNotMatch(html, /cart-button|cart-count|data-shop|site-search|checkout/i, file);
  }
});
