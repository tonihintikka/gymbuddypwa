import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {devices,webkit} from 'playwright';
import {preview} from 'vite';

const browser=await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE || undefined});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const context=await browser.newContext({...devices['iPhone 13'],locale:'fi-FI',viewport:{width:375,height:667}});
const page=await context.newPage();
page.setDefaultTimeout(6000);
const btn=(name)=>page.getByRole('button',{name,exact:true});
const errors=[];page.on('pageerror',err=>errors.push(err.message));
try {
  await page.goto(pathToFileURL(resolve('docs/treeniliikkeen-vaihto.html')).href);
  const names=await page.evaluate(()=>programGuideMoves.map(m=>m.name));
  assert.equal(names.length,28);
  for(const name of names){
    if(await page.locator('#current').textContent()!==name){
      await btn('Vaihda liike').tap();await btn(name).tap();
    }
    await btn('Liikeohje').tap();
    const sheet=page.getByRole('dialog',{name,exact:true});
    await sheet.waitFor();
    assert.ok((await sheet.locator('.motion-setup').textContent()).length>25);
    const art=sheet.locator('svg'), initial=await art.innerHTML();
    await sheet.locator('input').fill('100');assert.notEqual(await art.innerHTML(),initial);
    await btn('Sulje').tap();
    await page.waitForFunction(()=>document.activeElement?.id==='info');
  }
  console.log('Opened, scrubbed and closed all 28 guides from the file preview.');
  await page.goto(server.resolvedUrls.local[0]);
  await btn('Select Day').click();
  await page.getByRole('button',{name:/^Day 4 - Lower B/}).tap();
  await page.getByRole('button',{name:/^(Liikeohje|Exercise guide): Hack Squat$/}).tap();
  const fi=await btn('Sulje').count()>0, close=fi?'Sulje':'Close';
  await page.locator('dialog.motion-sheet').waitFor();
  await page.setViewportSize({width:320,height:480});
  await page.locator('.motion-scroll').evaluate(el=>el.scrollTop=el.scrollHeight);
  const closeRect=await btn(close).boundingBox();
  assert.ok(closeRect.height>=44 && closeRect.width>=44 && closeRect.y>=0 && closeRect.y+closeRect.height<=480);
  assert.ok(await page.locator('.motion-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await btn(close).tap();
  await page.setViewportSize({width:375,height:667});
  await btn('Start Day 4 - Lower B').tap();
  for(let i=0;i<3;i++)await btn('Next').tap();
  await page.getByLabel('Weight',{exact:true}).fill('42,5');await page.getByLabel('Reps',{exact:true}).fill('13');
  await btn('RIR 0').tap();
  for(const label of ['Failure','Paused','Slow Eccentric'])await page.getByLabel(label,{exact:true}).check();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  await page.locator('button.motion-open').tap();
  const sheet=page.locator('dialog.motion-sheet');
  await sheet.waitFor();
  const initial=await sheet.locator('svg').innerHTML();
  await btn(fi?'Näytä toisto':'Play movement').tap();
  await page.waitForFunction(markup=>document.querySelector('.motion-sheet svg').innerHTML!==markup,initial);
  await btn(fi?'Pysäytä':'Pause').tap();
  await page.screenshot({path:process.env.GUIDE_SCREENSHOT||'/tmp/gymtrack-guide-375.png'});
  await page.keyboard.press('Escape');
  await sheet.waitFor({state:'detached'});
  assert.equal(await page.getByLabel('Weight',{exact:true}).inputValue(),'42,5');
  assert.equal(await page.getByLabel('Reps',{exact:true}).inputValue(),'13');
  assert.equal(await btn('RIR 0').getAttribute('aria-pressed'),'true');
  for(const label of ['Failure','Paused','Slow Eccentric'])assert.ok(await page.getByLabel(label,{exact:true}).isChecked());
  await btn('Alternatives').tap();await btn('Use Goblet Squat today').tap();
  await page.getByRole('button',{name:/^(Liikeohje|Exercise guide): Goblet Squat$/}).tap();
  await btn(fi?'Näytä ylhäältä':'View from above').tap();await btn(close).tap();
  assert.deepEqual(errors,[]);
  console.log('Production preview: day card, short screen, offline guide, animation, Escape, six draft fields and substituted exercise OK.');
}finally{await browser.close();await new Promise(r=>server.httpServer.close(r))}
