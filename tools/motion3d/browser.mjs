import {chromium,webkit} from 'playwright';
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import moves from './moves.json' with {type:'json'};

const url=pathToFileURL('dist/gymtrack-3d.html').href;
for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?
    {channel:'chrome',args:['--enable-unsafe-swiftshader']}:
    {executablePath:process.env.WEBKIT_EXECUTABLE || undefined});
  try {
    const errors=[];
    const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}});
    // WebKit's offline flag also blocks file: navigation. Deny network requests directly.
    await context.route(/^https?:/,route=>route.abort());
    const page=await context.newPage();
    page.setDefaultTimeout(7500);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
    const tap=sel=>page.locator(sel).tap();
    const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.goto(url);
    await page.locator('canvas').waitFor();
    assert.equal(await page.locator('nav button').count(),moves.length);
    for(const [i,m] of moves.entries()){
      await page.selectOption('#picker select',m.id);
      assert(await page.locator('h1').textContent());
      await tap('#start');
      assert.equal(await page.inputValue('#line'),'0');
      await tap('#play');
      await page.waitForFunction(()=>+document.querySelector('#line').value>0);
      await tap('#play');
      await page.locator('#line').fill('250');
      for(const b of await page.locator('#views button').all()){
        await b.tap();
        assert.equal(await b.getAttribute('aria-pressed'),'true');
        assert.equal(await page.inputValue('#line'),'250');
      }
      assert.equal(await page.locator('#markers polygon').count(),['goblet','sled','lever','squat','front-squat','smith-squat','sumo-deadlift'].includes(m.rig)?2:0);
      await tap('#reset');
      await tap('#open');
      assert.equal(await page.locator('#markers circle').count(),24);
      const old=await page.locator('#markers').innerHTML();
      for(const slider of await page.locator('#sizes input').all()){
        await slider.fill(await slider.getAttribute('min'));
      }
      assert.notEqual(await page.locator('#markers').innerHTML(),old);
      await tap('#defaults');
      assert.equal(await page.locator('#markers').innerHTML(),old);
      await tap('#done');
      await fit();
    }
    await tap('#speed');
    assert.equal(await page.textContent('#speed'),'0,5×');
    for(const [width,height] of [[320,568],[375,667],[844,390],[1200,820]]){
      await page.setViewportSize({width,height});
      await fit();
      await tap('#open');
      await fit();
      await tap('#open');
    }
    await page.addInitScript(()=>{
      const old=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(name,...args){
        return name==='webgl2'?null:old.call(this,name,...args);
      };
    });
    await page.reload();
    await page.locator('#flat svg').waitFor();
    for(const move of moves){
      await page.selectOption('#picker select',move.id);
      assert(await page.locator('#flat svg').innerHTML());
      assert(await page.locator('#open').isHidden());
      await tap('#start');
    }
    assert.deepEqual(errors,[]);
    console.log(engine.name()+': offline 3D, camera, playback, proportions, responsive layout and fallback OK');
  }finally{await browser.close();}
}
