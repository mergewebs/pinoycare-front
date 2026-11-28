// Dependency-free Chrome smoke check. Run with the preview server on port 5173.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const artifacts = path.resolve('artifacts');
await mkdir(artifacts,{recursive:true});
const child=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9227',`--user-data-dir=${path.join(artifacts,'chrome-profile')}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
let socket;
try {
  let targets;
  for(let i=0;i<50;i++){try{targets=await(await fetch('http://127.0.0.1:9227/json')).json();break;}catch{await new Promise(r=>setTimeout(r,200));}}
  assert(targets,'Chrome failed to launch');
  const target=targets.find(t=>t.type==='page');
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  let id=0;const pending=new Map();const exceptions=[];const failedRequests=[];
  socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p?.reject(new Error(m.error.message));else p?.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails);else if(m.method==='Network.responseReceived'&&m.params.response.status>=400)failedRequests.push(m.params.response.url);});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const messageId=++id;pending.set(messageId,{resolve,reject});socket.send(JSON.stringify({id:messageId,method,params}));});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://127.0.0.1:5173'});
  for(let i=0;i<60;i++){if(await evaluate("document.readyState==='complete' && !!document.querySelector('.testimonial-name')?.textContent"))break;await new Promise(r=>setTimeout(r,100));}
  await evaluate('document.fonts.ready.then(()=>true)');
  await evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{});})).then(()=>true)");
  assert.equal(await evaluate('document.title'),'Pinoy Care – Housekeeping & Cleaning Company');
  await evaluate("document.querySelector('[data-hero-slide=\"1\"]').click()");
  assert.equal(await evaluate("document.querySelector('#hero-heading').textContent"),'A fresh kitchen.A happier home.');
  await evaluate("document.querySelector('[data-hero-slide=\"0\"]').click()");
  assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true,'Desktop overflow');
  const broken=await evaluate("[...document.images].filter(i=>!i.complete || !i.naturalWidth).map(i=>i.src)");assert.deepEqual(broken,[],'Broken images');
  await evaluate("document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in-view'))");
  await new Promise(r=>setTimeout(r,850));
  const metrics=await send('Page.getLayoutMetrics');
  let shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1440,height:metrics.cssContentSize.height,scale:1}});await writeFile(path.join(artifacts,'desktop.png'),Buffer.from(shot.data,'base64'));
  await evaluate("document.querySelector('[data-book]').click()");assert.equal(await evaluate("document.querySelector('dialog').open"),true);
  await evaluate("const f=document.querySelector('#booking-form');f.elements.name.value='Test Visitor';f.elements.email.value='visitor@example.com';f.elements.date.value='2027-01-15';f.querySelector('[type=checkbox]').checked=true;f.requestSubmit()");
  assert.equal(await evaluate("document.querySelector('#dialog-body h2').textContent"),'Your Pinoy Care request is ready');
  await evaluate("document.querySelector('dialog').close();document.querySelector('[data-search]').click();document.querySelector('#site-search').value='prices';document.querySelector('#site-search').dispatchEvent(new Event('input',{bubbles:true}))");
  assert.equal(await evaluate("document.querySelectorAll('.search-result').length"),1);
  await evaluate("document.querySelector('dialog').close();document.querySelector('[data-shop]').click();document.querySelector('[data-add]').click();document.querySelector('#dialog-body [data-cart]').click()");
  assert.equal(await evaluate("document.querySelectorAll('.cart-row').length>0"),true);
  await evaluate("document.querySelector('dialog').close();document.querySelector('[data-slide=\"1\"]').click()");
  assert.equal(await evaluate("document.querySelector('.testimonial-name').textContent"),'Thoughtful details');
  await evaluate("document.querySelectorAll('.accordions details')[2].open=true");
  await new Promise(r=>setTimeout(r,100));
  assert.equal(await evaluate("document.querySelectorAll('.accordions details[open]').length"),1);
  await evaluate("(()=>{const f=document.querySelector('#inline-enquiry');f.elements.name.value='Test Visitor';f.elements.email.value='visitor@example.com';f.elements.message.value='Weekly cleaning enquiry';f.requestSubmit()})()");
  assert.equal(await evaluate("document.querySelector('#dialog-body h2').textContent"),'Your Pinoy Care enquiry is ready');
  await evaluate("document.querySelector('dialog').close()");
  await evaluate("document.querySelector('#inline-enquiry').reset()");
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await evaluate('window.scrollTo(0,0)');
  await new Promise(r=>setTimeout(r,300));
  assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true,'Mobile overflow');
  await evaluate("document.querySelector('.menu-toggle').click()");assert.equal(await evaluate("document.querySelector('.menu-toggle').getAttribute('aria-expanded')"),'true');
  await evaluate("document.querySelector('.menu-close').click()");
  await evaluate("document.querySelector('.toast').classList.remove('show')");
  await new Promise(r=>setTimeout(r,300));
  const mobile=await send('Page.getLayoutMetrics');shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:390,height:mobile.cssContentSize.height,scale:1}});await writeFile(path.join(artifacts,'mobile.png'),Buffer.from(shot.data,'base64'));
  for(const width of [320,768,1024]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<700});
    assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true,`Overflow at ${width}px`);
  }
  assert.deepEqual(exceptions,[],'Browser JavaScript exceptions');assert.deepEqual(failedRequests,[],'Failed HTTP requests');
  console.log('PASS: desktop/mobile layout, local assets, booking form, search, cart, testimonials, FAQ, and mobile menu.');
  console.log('Screenshots saved to artifacts/desktop.png and artifacts/mobile.png');
} finally {socket?.close();child.kill();}
