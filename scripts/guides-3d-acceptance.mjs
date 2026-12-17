import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { devices, webkit, chromium } from 'playwright';
import { createServer, preview } from 'vite';
import moves from '../tools/motion3d/moves.json' with {type:'json'};

const catalog=await createServer({configFile:false,optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false}});
const names=new Map();
try{
  const {builtInPrograms}=await catalog.ssrLoadModule('/src/features/program/hooks/usePrograms.ts');
  const {setup}=await catalog.ssrLoadModule('/src/features/exercise/guides/content.ts');
  const program=builtInPrograms.find(p=>p.id==='five-day-40plus');
  for(const day of program.days)for(const row of day.exercises)
    for(const id of [row.exerciseId,...row.alternativeExerciseIds??[]])names.set(id,setup[id][0]);
  assert.equal(names.size,29);
  const {defaultExercises}=await catalog.ssrLoadModule('/src/features/exercise/hooks/useExercises.ts');
  for(const exercise of defaultExercises){
    const row=setup[exercise.id];
    assert(row?.length===3 && row.every(x=>x.trim()),exercise.id);
    names.set(exercise.id,row[0]);
  }
  assert.equal(new Set(names.values()).size,names.size,'Finnish picker labels must be distinct');
  assert.equal(names.size,defaultExercises.length);
  const ids=moves.map(m=>m.id);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual([...names.keys()].sort(),ids.sort());
}finally{await catalog.close()}
const sw=await readFile('dist/sw.js','utf8');
assert.match(sw,/player-[\w-]+\.js/);
// Vite gives identical pictures (for example lunge and lunges) a single URL.
const images=new Map();
for(const name of await readdir('dist/assets')){
  if(name.endsWith('.webp'))images.set((await readFile('dist/assets/'+name)).toString('base64'),name);
}
const paths=new Map();
for(const id of names.keys()){
  const data=await readFile('src/features/exercise/guides/thumbs/'+id+'.webp');
  const asset=images.get(data.toString('base64'));
  assert(asset && sw.includes('assets/'+asset),'Missing cached thumbnail '+id);
  paths.set(id,asset);
}
const engine=process.argv.includes('--chrome')?chromium:webkit;
const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_EXECUTABLE||undefined}:
  {channel:'chrome',args:['--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
  const context=await browser.newContext({...devices['iPhone 13'],locale:'fi-FI',deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(12000);
  page.on('pageerror',err=>errors.push(err.message));
  const btn=name=>page.getByRole('button',{name,exact:true});
  const sheet=page.locator('dialog.motion-sheet'), canvas=sheet.locator('canvas');
  const thumb=page.locator('button.motion-thumbnail');
  const phase=sheet.locator('.motion-phase input');
  const fit=async()=>assert.ok(await sheet.evaluate(d=>[d,d.querySelector('.motion-scroll')].every(e=>e.scrollWidth<=e.clientWidth+1)
    && [...d.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)));
  await page.goto(server.resolvedUrls.local[0]);
  await btn('Select Day').click();
  await btn('Start Day 4 - Lower B').tap();
  for(let i=0;i<3;i++)await btn('Seuraava liike').tap();
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/player-')).length),0);
  // WebKit's offline flag can reject a request before the service worker sees it.
  // Stop the origin itself. Even the first 3D module must come from the cache.
  await server.close();
  for(const [index,move] of moves.entries()){
    const name=names.get(move.id);
    console.log(engine.name(),index+1,move.id);
    if(await page.locator('.training-title h1').textContent()!==name){
      await btn('Vaihda liike').tap();await btn('Valitse '+name).tap();
    }
    await page.waitForFunction(id=>{
      const img=document.querySelector('.motion-thumbnail img');
      return img?.naturalWidth===192&&img.src.endsWith('/'+id);
    },paths.get(move.id));
    const size=await thumb.boundingBox();
    assert(size.width>=44&&size.height>=44);
    if(index===1)await page.screenshot({path:'/tmp/gt-workout.png',animations:'disabled'});
    await thumb.tap();
    await canvas.waitFor();
    assert.equal(await sheet.locator('h2').textContent(),name);
    await fit();
    const before=await canvas.screenshot();
    await phase.fill(['quadruped','dead','bicycle-crunches','mountain-climbers'].includes(move.rig)?'25':'50');
    const after=await canvas.screenshot();
    assert(after.length>2000&& !before.equals(after),'Missing movement '+move.id);
    if(index===1){
      await page.screenshot({path:'/tmp/gt-guide.png'});
      for(const name of ['Sivu','Etu','Taka','Näytä ylhäältä','Viisto','Lähennä','Loitonna'])await btn(name).tap();
      const bounds=await canvas.boundingBox();
      await page.mouse.move(bounds.x+70,bounds.y+90);
      await page.mouse.down();await page.mouse.move(bounds.x+145,bounds.y+78);await page.mouse.up();
      assert.equal(await sheet.locator('.motion-views [aria-pressed=true]').count(),0);
      await sheet.locator('summary').tap();await btn('Nivelpisteet').tap();
      const joints=sheet.locator('#markers');
      assert.equal(await joints.locator('circle').count(),24);
      const old=await joints.innerHTML();
      for(const input of await sheet.locator('details input').all())await input.fill(await input.getAttribute('min'));
      assert.notEqual(await joints.innerHTML(),old);
      await btn('Palauta mitat').tap();assert.equal(await joints.innerHTML(),old);
      await sheet.locator('summary').tap();
      await btn('Toistonopeus').tap();await btn('Näytä toisto').tap();
      await page.waitForFunction(()=>+document.querySelector('.motion-phase input').value>50);
      await btn('Pysäytä').tap();
      for(const [width,height] of [[320,568],[375,667],[844,390],[390,844]]){
        await page.setViewportSize({width,height});await fit();
      }
    }
    await btn('Sulje').tap();await sheet.waitFor({state:'detached'});
    assert(await thumb.evaluate(b=>document.activeElement===b));
  }

  await page.addInitScript(()=>{
    const old=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(name,...args){
      if(name==='webgl2'){document.body.dataset.noGpu='true';return null}
      return old.call(this,name,...args);
    };
  });
  await page.reload();await thumb.tap();
  await page.waitForFunction(()=>document.body.dataset.noGpu);
  const svg=sheet.locator('.motion-art svg'),initial=await svg.innerHTML();
  await phase.fill('100');assert.notEqual(initial,await svg.innerHTML());
  await btn('Sulje').tap();
  assert.deepEqual(errors,[]);
  console.log(engine.name(),names.size,'offline 3D guides and SVG fallback passed');
}finally{await browser.close();if(server.httpServer.listening)await server.close()}
