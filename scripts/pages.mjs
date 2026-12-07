import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {escapeHTML as esc, slug, laundryServices, serviceOptions} from '../site-data.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const template = name => readFile(path.join(root, 'templates', `${name}.html`), 'utf8');
const [layout, home, contact, jobs, services, jobForm] = await Promise.all(['layout', 'home', 'contact', 'jobs', 'services', 'job-form'].map(template));
const enquiryChoice = (await template('enquiry-choice')).replace('{{inline-job-form}}', jobForm.replace('id="modal-job-form"', 'id="job-form"').replace('class="form-grid"', 'class="home-enquiry-fields"'));
const contactPage = (await template('contact-page')).replace('{{enquiry-choice}}', enquiryChoice).replace('{{job-form}}', jobForm).replace('{{service-options}}', serviceOptions.map(option => `<option${option === 'General enquiry' ? ' selected' : ''}>${esc(option)}</option>`).join(''));
const contactSection = contact.replace('{{enquiry-choice}}', enquiryChoice).replace('{{service-options}}', serviceOptions.map(option => `<option${option === 'General enquiry' ? ' selected' : ''}>${esc(option)}</option>`).join(''));
const serviceContent = services.replace('{{laundry-services}}', laundryServices.map(service => `<a class="services-entry" id="${slug(service.name)}" href="contact.html?service=${encodeURIComponent(service.name)}#enquiry"><span class="services-icon" aria-hidden="true">${service.icon}</span><h3>${esc(service.name)}</h3><p class="services-entry-description">${esc(service.description)}</p><span class="services-entry-link">Enquire now</span></a>`).join(''));
const routes = [
  {file:'index.html', title:'Filipino Care – Housekeeping & Cleaning Company', description:'Filipino domestic service in Spain. Thoughtful cleaning, Filipino warmth, and personal attention for your home.', content:home.replace('{{contact-section}}', contactSection).replace('{{job-form}}', jobForm)},
  {file:'services.html', title:'Our Services', description:'Discover our laundry services, fabric care, and professional window cleaning.', content:serviceContent, customHeading:true},
  {file:'jobs.html', title:'Jobs', description:'Find the kind of cleaning work that fits your skills. Share your location and availability to enquire about current opportunities.', content:jobs.replace('{{job-form}}', jobForm).replace(/<a\b([^>]*href="[^"]*#application"[^>]*)>/g, '<a$1 data-care-dialog="work" aria-haspopup="dialog" aria-controls="content-dialog">'), customHeading:true},
  {file:'contact.html', title:'Contact', description:'A happier home starts with a conversation. Contact Filipino Care by telephone, WhatsApp, or email, or tell us about your cleaning needs.', content:contactPage, customHeading:true}
];

const anchors = {'#top':'index.html', '#services':'services.html', '#jobs':'jobs.html', '#contact':'contact.html'};
// Render navigation as ordinary links so all four pages work independently.
function links(html) {
  return html.replace(/<(a|button)\b([^>]*\bdata-(book|job|service)(?![\w-])(?:="([^"]*)")?[^>]*)>([\s\S]*?)<\/\1>/g, (_, tag, attrs, type, value = '', label) => {
    let href;
    if (type === 'service') href = 'services.html#laundry-services';
    else {
      href = type === 'book' ? 'contact.html' : 'jobs.html';
      if (value) href += `?${type === 'book' ? 'service' : 'role'}=${encodeURIComponent(value.replaceAll('&amp;', '&'))}`;
      href += type === 'book' ? '#enquiry' : '#application';
    }
    attrs = attrs.replace(/\s*(?:href|type|data-(?:book|job|service))(?![\w-])(?:="[^"]*")?/g, '');
    return `<a${attrs} href="${href}">${label}</a>`;
  }).replace(/href="(#[^"]+)"/g, (match, anchor) => anchors[anchor] ? `href="${anchors[anchor]}"` : match);
}

export const pageFiles = routes.map(route => route.file);
export async function generatePages() {
  for (const route of routes) {
    const heading = route.file === 'index.html' || route.customHeading ? '' : `<section class="page-heading"><div class="container"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-current="page">${esc(route.title)}</span></nav><p class="eyebrow">Filipino Care · Filipino domestic service</p><h1>${esc(route.title)}</h1><p>${esc(route.description)}</p></div></section>`;
    let html = layout.replace('{{content}}', heading + route.content)
      .replace(/<title>.*?<\/title>/, `<title>${esc(route.file === 'index.html' ? route.title : route.title + ' | Filipino Care')}</title>`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(route.description)}">`)
      .replace('<body>', `<body data-page="${route.file.replace('.html', '')}">`);
    if (route.file === 'services.html') html = html.replace('</head>', '  <link rel="stylesheet" href="services.css?v=20261204-refresh">\n</head>');
    if (route.file === 'contact.html') html = html.replace('</head>', '  <link rel="stylesheet" href="contact.css?v=20261204-refresh">\n</head>');
    if (route.file === 'jobs.html') html = html.replace('</head>', '  <link rel="stylesheet" href="jobs.css?v=20261207-modal">\n  <script type="module" src="jobs.js?v=20261207-modal"></script>\n</head>');
    html = links(html).replace(/<a class="nav-link" href="([^"]+)"/g, (match, href) => href === route.file ? `<a class="nav-link active" aria-current="page" href="${href}"` : match);
    // Mark current links in the mobile and footer navigation as well.
    html = html.replace(/<nav aria-label="(?:All pages|Footer navigation)">[\s\S]*?<\/nav>/g, nav => nav.replace(`<a href="${route.file}"`, `<a aria-current="page" href="${route.file}"`));
    await writeFile(path.join(root, route.file), html);
  }
  return pageFiles;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await generatePages();
  console.log(`Generated ${pageFiles.length} static pages.`);
}
