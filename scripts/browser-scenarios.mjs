import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pageFiles} from './pages.mjs';

export async function verifyPages({send, evaluate, siteUrl, artifacts}) {
  const wait = async (expression, label) => {
    for (let attempt = 0; attempt < 120; attempt++) {
      if (await evaluate(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`Timed out: ${label}`);
  };
  const loaded = file => wait(`location.pathname==='/'+${JSON.stringify(file)} && document.readyState==='complete' && document.body.dataset.page===${JSON.stringify(file.replace('.html',''))}`, file);
  const navigate = async (file = 'index.html') => {
    await send('Page.navigate', {url:`${siteUrl}/${file}`});
    await loaded(file.split(/[?#]/)[0]);
  };
  const clickLink = async (selector, file) => {
    await evaluate(`window.fullPageNavigationProbe=true;document.querySelector(${JSON.stringify(selector)}).click()`);
    await loaded(file);
    assert.equal(await evaluate('window.fullPageNavigationProbe'), undefined, 'Link loads a new HTML document');
  };
  const screenshot = async name => {
    await evaluate("document.fonts.ready.then(()=>Promise.all([...document.images].map(image=>{image.loading='eager';return image.decode().catch(()=>{});})))");
    await new Promise(resolve => setTimeout(resolve, 750));
    const metrics = await send('Page.getLayoutMetrics');
    const shot = await send('Page.captureScreenshot', {format:'png', captureBeyondViewport:true, clip:{x:0,y:0,width:metrics.cssLayoutViewport.clientWidth,height:metrics.cssContentSize.height,scale:1}});
    await writeFile(path.join(artifacts, name), Buffer.from(shot.data, 'base64'));
  };
  const verifyEnquiryChoice = async () => {
    await evaluate("document.querySelector('#inline-enquiry [name=name]').value='Keep my details';document.querySelector('[data-enquiry-choice] [value=work]').click()");
    assert.equal(await evaluate("document.querySelector('[data-cleaner-panel]').hidden"), true);
    assert.equal(await evaluate("document.querySelector('[data-work-panel]').hidden"), false);
    assert.equal(await evaluate("document.querySelector('dialog').open"), false, 'Find work shows the form directly in the card');
    await evaluate("(()=>{const form=document.querySelector('[data-work-panel] form');form.elements.name.value='Inline Applicant';form.elements.email.value='applicant@example.com';form.elements.city.value='Madrid';form.elements.experience.value='Two years';form.elements.availability.value='Weekdays';})()");
    await evaluate("document.querySelector('[data-enquiry-choice] [value=cleaner]').click();document.querySelector('[data-enquiry-choice] [value=work]').click()");
    assert.equal(await evaluate("document.querySelector('#job-form [name=city]').value"), 'Madrid', 'Work details survive switching');
    await evaluate("document.querySelector('#job-form').requestSubmit()");
    assert((await evaluate("document.querySelector('[data-download-request]').dataset.downloadRequest")).includes('City or area: Madrid'));
    await evaluate("document.querySelector('.dialog-close').click()");
    await evaluate("document.querySelector('[data-enquiry-choice] [value=cleaner]').click()");
    assert.equal(await evaluate("document.querySelector('[data-cleaner-panel]').hidden"), false);
    assert.equal(await evaluate("document.querySelector('[data-work-panel]').hidden"), true);
    assert.equal(await evaluate("document.querySelector('#inline-enquiry [name=name]').value"), 'Keep my details');
    await evaluate("document.querySelector('#inline-enquiry [name=name]').value=''");
  };
  await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await navigate();
  await verifyEnquiryChoice();
  await wait("document.querySelector('#hero-heading .hero-title-line')!==null", 'Home carousel initialization');
  assert.equal(await evaluate("document.querySelectorAll('.care-path').length"), 2);
  assert.equal(await evaluate("document.querySelectorAll('.hero-photo-frame').length"), 2);
  await evaluate("document.querySelector('[data-hero-slide=\"1\"]').click()");
  assert.equal(await evaluate("document.querySelector('#hero-heading').textContent"), 'A fresh kitchen.A happier home.');
  await new Promise(resolve => setTimeout(resolve, 8250));
  assert.equal(await evaluate("document.querySelector('[data-hero-slide=\"2\"]').getAttribute('aria-pressed')"), 'true', 'Home carousel keeps its autoplay');
  await evaluate("document.querySelector('[data-hero-slide=\"0\"]').click()");
  await screenshot('desktop.png');

  for (const width of [1440, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height:900,deviceScaleFactor:1,mobile:width<700});
    for (const kind of ['cleaner', 'work']) {
      await evaluate(`document.querySelector('[data-care-dialog="${kind}"]').click()`);
      assert.equal(await evaluate("document.querySelector('dialog').open"), true);
      assert.equal(await evaluate('location.pathname'), '/index.html', 'Care choices keep the visitor on Home');
      assert.equal(await evaluate("document.activeElement.id"), 'dialog-title');
      assert.equal(await evaluate("document.querySelector('#dialog-body').scrollWidth <= document.querySelector('#dialog-body').clientWidth"), true, `${kind} modal overflow at ${width}px`);
      assert.equal(await evaluate("(()=>{const box=document.querySelector('dialog').getBoundingClientRect();return box.left>=0 && box.right<=innerWidth && box.top>=0 && box.bottom<=innerHeight})()"), true);
      if (kind === 'cleaner') {
        assert.equal(await evaluate("document.querySelector('#modal-enquiry [name=service]').value"), 'Regular cleaning');
        assert(await evaluate("document.querySelector('#modal-enquiry [type=date]').min"));
        await evaluate("(()=>{const form=document.querySelector('#modal-enquiry');form.elements.name.value='Modal Visitor';form.elements.email.value='visitor@example.com';form.elements.message.value='Weekly cleaning';form.requestSubmit()})()");
        assert((await evaluate("document.querySelector('[data-download-request]').dataset.downloadRequest")).includes('Service: Regular cleaning'));
      } else {
        await evaluate("(()=>{const form=document.querySelector('#modal-job-form');form.elements.name.value='Modal Applicant';form.elements.email.value='applicant@example.com';form.elements.city.value='Madrid';form.elements.experience.value='Two years';form.elements.availability.value='Weekdays';form.requestSubmit()})()");
        assert((await evaluate("document.querySelector('[data-download-request]').dataset.downloadRequest")).includes('City or area: Madrid'));
      }
      await evaluate("document.querySelector('.dialog-close').click()");
      await wait(`document.activeElement.dataset.careDialog==='${kind}'`, 'Focus returns to the care choice');
      assert.equal(await evaluate("document.body.classList.contains('overlay-open')"), false);
    }
  }
  await evaluate("document.querySelector('[data-care-dialog=cleaner]').click()");
  await send('Input.dispatchKeyEvent', {type:'keyDown', key:'Escape', code:'Escape', windowsVirtualKeyCode:27});
  await send('Input.dispatchKeyEvent', {type:'keyUp', key:'Escape', code:'Escape', windowsVirtualKeyCode:27});
  await wait("!document.querySelector('dialog').open", 'Escape closes the care modal');
  await evaluate("document.querySelector('[data-care-dialog=work]').click()");
  await send('Input.dispatchMouseEvent', {type:'mousePressed',x:2,y:2,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent', {type:'mouseReleased',x:2,y:2,button:'left',clickCount:1});
  await wait("!document.querySelector('dialog').open", 'Backdrop closes the care modal');
  await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  console.log('PASS: both home care modals, submissions, focus restoration, Escape, backdrop, and mobile layouts.');

  await clickLink('.reference-service', 'services.html');
  assert.equal(await evaluate('location.hash'), '#laundry-services');
  assert.equal(await evaluate("document.querySelectorAll('.services-entry').length"), 6);
  assert.equal(await evaluate("document.querySelector('.services-video, [data-service-video]')"), null);
  await clickLink('.services-entry', 'contact.html');
  await verifyEnquiryChoice();
  assert.equal(await evaluate("document.querySelector('[name=service]').value"), 'Laundry by weight');
  await send('Page.reload'); await loaded('contact.html');
  assert.equal(await evaluate("document.querySelector('[name=service]').value"), 'Laundry by weight', 'Selection survives direct reload');
  await evaluate("(()=>{const form=document.querySelector('#inline-enquiry');form.elements.name.value='<Test Visitor>';form.elements.email.value='visitor@example.com';form.elements.date.value='2099-01-15';form.elements.message.value='A regular clean please';form.requestSubmit()})()");
  assert.equal(await evaluate("document.querySelector('dialog').open"), true);
  assert.equal(await evaluate("document.querySelector('.success-state p').textContent.includes('<Test Visitor>')"), true);
  const enquiry = await evaluate("document.querySelector('[data-download-request]').dataset.downloadRequest");
  assert(enquiry.includes('Service: Laundry by weight') && enquiry.includes('2099-01-15') && enquiry.includes('A regular clean please'));
  await evaluate("document.querySelector('dialog').close()");
  await evaluate('history.back()'); await loaded('services.html');
  await evaluate('history.forward()'); await loaded('contact.html');

  await navigate('jobs.html');
  await wait("document.querySelectorAll('.jobs-pagination a').length===3", 'Jobs listing initialization');
  const visibleJobs = () => evaluate("[...document.querySelectorAll('[data-job-card]')].filter(card=>!card.hidden).map(card=>card.querySelector('h2').textContent)");
  assert.deepEqual(await visibleJobs(), ['Home cleaning', 'Kitchen & bathroom cleaning']);
  await evaluate("document.querySelector('.jobs-page-next').click()");
  assert.deepEqual(await visibleJobs(), ['Deep & upholstery cleaning']);
  assert.equal(await evaluate("new URLSearchParams(location.search).get('page')"), '2');
  await send('Page.reload'); await loaded('jobs.html');
  await wait("document.querySelector('.jobs-pagination [aria-current=page]')?.textContent==='2'", 'Jobs pagination survives reload');
  assert.deepEqual(await visibleJobs(), ['Deep & upholstery cleaning']);
  await evaluate("document.querySelector('#jobs-query').value='UPHOLSTERY';document.querySelector('.jobs-search').requestSubmit()");
  assert.deepEqual(await visibleJobs(), ['Deep & upholstery cleaning']);
  assert.equal(await evaluate("document.querySelector('#jobs-results').textContent"), '1 result for “UPHOLSTERY”');
  assert.equal(await evaluate("document.querySelector('.jobs-pagination').hidden"), true);
  await evaluate("history.back()");
  await wait("new URLSearchParams(location.search).get('page')==='2' && document.querySelector('#jobs-query').value===''", 'Search history restores page 2');
  await evaluate("history.forward()");
  await wait("document.querySelector('#jobs-query').value==='UPHOLSTERY'", 'Search history restores query');
  await evaluate("document.querySelector('#jobs-query').value='<no matching role>';document.querySelector('.jobs-search').requestSubmit()");
  assert.deepEqual(await visibleJobs(), []);
  assert.equal(await evaluate("document.querySelector('.jobs-empty').hidden"), false);
  assert.equal(await evaluate("document.querySelector('#jobs-results').textContent.includes('<no matching role>')"), true);
  assert.equal(await evaluate("document.querySelector('#jobs-results').children.length"), 0, 'Search renders user text safely');
  await evaluate("document.querySelector('.jobs-empty .jobs-clear').click()");
  assert.deepEqual(await visibleJobs(), ['Home cleaning', 'Kitchen & bathroom cleaning']);
  await evaluate("document.querySelector('[data-job-filter=Home]').click()");
  assert.deepEqual(await visibleJobs(), ['Home cleaning']);
  await evaluate("document.querySelector('.jobs-search-clear').click()");
  await navigate('jobs.html');
  await screenshot('jobs-desktop.png');
  console.log('PASS: jobs search, safe empty state, clear, category filters, pagination, URL persistence, refresh, and browser history.');
  // Jobs uses the same modal as Home and has no form at the bottom of the page.
  for (const width of [1440, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height:900,deviceScaleFactor:1,mobile:width<700});
    await evaluate("document.querySelector('.jobs-apply-link').click()");
    assert.equal(await evaluate("document.querySelector('dialog').open"), true);
    assert.equal(await evaluate("document.querySelector('.jobs-application, #job-form')"), null);
    assert.equal(await evaluate("document.querySelector('#modal-job-form [name=role]').value"), 'Any cleaning work');
    assert.equal(await evaluate("document.querySelector('#dialog-body').scrollWidth <= document.querySelector('#dialog-body').clientWidth"), true, `Jobs modal overflow at ${width}px`);
    assert.equal(await evaluate("(()=>{const box=document.querySelector('dialog').getBoundingClientRect();return box.left>=0 && box.right<=innerWidth && box.top>=0 && box.bottom<=innerHeight})()"), true);
    if (width !== 320) await screenshot(`jobs-application-${width === 1440 ? 'desktop' : 'mobile'}.png`);
    await evaluate("document.querySelector('.dialog-close').click()");
    await wait("document.activeElement.classList.contains('jobs-apply-link')", 'Focus returns to the Jobs application button');
  }
  await evaluate("document.querySelector('#jobs .article-more').click()");
  await wait("document.querySelector('#modal-job-form [name=role]').value==='Home cleaning'", 'Selected job role');
  assert.equal(await evaluate('location.pathname'), '/jobs.html');
  await evaluate("(()=>{const form=document.querySelector('#modal-job-form');form.elements.name.value='Test Applicant';form.elements.email.value='applicant@example.com';form.elements.city.value='Madrid';form.elements.experience.value='Two years caring for homes';form.elements.availability.value='Weekday mornings';form.requestSubmit()})()");
  const application = await evaluate("document.querySelector('[data-download-request]').dataset.downloadRequest");
  assert(application.includes('Type of work: Home cleaning') && application.includes('Madrid') && application.includes('Weekday mornings'));
  for (const suffix of ['#application', '?role=Deep%20%26%20upholstery%20cleaning#application']) {
    await navigate(`jobs.html${suffix}`);
    await wait("document.querySelector('dialog').open", 'Direct application URL opens the modal');
    const expectedRole = suffix.startsWith('?') ? 'Deep & upholstery cleaning' : 'Any cleaning work';
    assert.equal(await evaluate("document.querySelector('#modal-job-form [name=role]').value"), expectedRole);
    await send('Page.reload'); await loaded('jobs.html');
    await wait("document.querySelector('dialog').open", 'Application modal survives reload');
    assert.equal(await evaluate("document.querySelector('#modal-job-form [name=role]').value"), expectedRole);
  }
  console.log('PASS: full document navigation, service details, contact form, Jobs application modal, role selection, direct URLs, refresh, browser back/forward, and carousel.');

  for (const file of pageFiles) {
    await navigate(file);
    assert.equal(await evaluate("document.querySelectorAll('h1').length"), 1, file);
    assert.equal(await evaluate("document.querySelector('dialog').open"), false, `${file} should open as a page`);
    const nav = await evaluate("[...document.querySelectorAll('.desktop-nav a')].map(link=>link.getAttribute('href'))");
    assert.deepEqual(nav, ['index.html', 'services.html', 'contact.html'], file);
    assert.equal(await evaluate("!!document.querySelector('.cart-button, #shop-content, #site-search')"), false);
    for (const width of [320,390,768,1024,1440]) {
      await send('Emulation.setDeviceMetricsOverride', {width,height:900,deviceScaleFactor:1,mobile:width<700});
      await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
      assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'), true, `${file} overflow at ${width}px`);
      if (await evaluate("!!document.querySelector('[data-enquiry-choice]')")) {
        await evaluate("document.querySelector('[data-enquiry-choice] [value=work]').click()");
        assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'), true, `${file} work form overflow at ${width}px`);
        await evaluate("document.querySelector('[data-enquiry-choice] [value=cleaner]').click()");
      }
    }
    const broken = await evaluate("Promise.all([...document.images].map(async image=>{image.loading='eager';await image.decode().catch(()=>{});return image.naturalWidth?null:image.getAttribute('src')})).then(results=>results.filter(Boolean))");
    assert.deepEqual(broken, [], `Broken images in ${file}`);
  }
  await navigate('services.html'); await screenshot('services-desktop.png');
  await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot('services-mobile.png');
  await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await navigate('contact.html'); await screenshot('contact-desktop.png');
  await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot('contact-mobile.png');
  await evaluate("document.querySelector('.menu-toggle').click()");
  assert.equal(await evaluate("document.querySelectorAll('#menu-panel nav a').length"), 3);
  assert.equal(await evaluate("document.querySelector('#menu-panel nav [aria-current=page]').textContent.includes('Contact')"), true);
  assert.equal(await evaluate("document.querySelector('#menu-panel .menu-contact a[href^=\"tel:\"]').getAttribute('href')"), 'tel:+34600000000');
  await screenshot('menu-mobile.png');
  await send('Emulation.setDeviceMetricsOverride', {width:320,height:640,deviceScaleFactor:1,mobile:true});
  assert.equal(await evaluate("(()=>{const panel=document.querySelector('#menu-panel');return panel.scrollWidth<=panel.clientWidth})()"), true, 'Menu fits narrow screens');
  await evaluate("document.querySelector('#menu-panel').scrollTop=10000");
  assert.equal(await evaluate("document.querySelector('#menu-panel .menu-contact').getBoundingClientRect().bottom<=innerHeight"), true, 'Bottom contact information remains reachable');
  await evaluate("document.querySelector('.menu-close').click()");
  assert.equal(await evaluate("document.activeElement===document.querySelector('.menu-toggle')"), true, 'Closing restores menu button focus');
  await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await evaluate("document.querySelector('.menu-toggle').click()");
  await clickLink('#menu-panel nav a[href="services.html"]', 'services.html');
  assert.equal(await evaluate("document.querySelector('.menu-toggle').getAttribute('aria-expanded')"), 'false');
  await navigate('jobs.html');
  await screenshot('jobs-mobile.png');
  await navigate(); await screenshot('mobile.png');
  await send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await evaluate("document.querySelector('[data-hero-slide=\"1\"]').click()");
  assert.equal(await evaluate("document.querySelector('#lady-hero-photo').getAnimations().filter(animation=>animation.playState==='running').length"), 0);
  await send('Emulation.setScriptExecutionDisabled', {value:true});
  await navigate('services.html');
  assert.equal(await evaluate("document.querySelectorAll('.services-entry').length"), 6);
  await navigate('jobs.html');
  assert.equal(await evaluate("document.querySelector('#job-form, .jobs-application, #modal-job-form')"), null, 'No application form renders at the bottom, even without JavaScript');
  assert.equal(await evaluate("!!document.querySelector('#care-application-template').content.querySelector('form')"), true);
  assert.equal(await evaluate("[...document.querySelectorAll('[data-job-card]')].filter(card=>card.getBoundingClientRect().width>0).length"), 3, 'All work categories remain visible without JavaScript');
  await send('Emulation.setScriptExecutionDisabled', {value:false});
  for (const file of ['about.html','booking.html','apply.html','store.html','cart.html','search.html','services-spring-cleaning.html']) {
    const response = await fetch(`${siteUrl}/${file}`);
    const body = await response.text();
    // Herd serves index.html for missing files; plain static servers return 404.
    assert(response.status === 404 || (response.status === 200 && body.includes('<body data-page="index">')), `${file} must not serve a removed page`);
  }
  console.log('PASS: only four pages remain; all pass responsive layouts at five widths, images, mobile navigation, static content without JavaScript, and removed-page checks.');
}
