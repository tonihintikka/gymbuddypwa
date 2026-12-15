import '../tools/motion3d/check-catalog.mjs';
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import moves from '../tools/motion3d/moves.json' with {type:'json'};

const dir='src/features/exercise/guides/thumbs';
await mkdir(dir,{recursive:true});
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
  import {stage} from './tools/motion3d/stage.mjs';
  import {dims} from './tools/motion3d/pose.mjs';
  const canvas=document.querySelector('canvas');
  const studio=stage(canvas,{thumbnail:true});
  studio.resize();
  window.render=(move,phase)=>{
    studio.setModel(move,dims);
    studio.view('Viisto');
    studio.draw(phase??(['quadruped','dead','mountain-climbers','bicycle-crunches'].includes(move.rig)?.25:.5),false,false);
    const copy=document.createElement('canvas');
    const size=copy.width=copy.height=canvas.width;
    const c=copy.getContext('2d');
    c.drawImage(canvas,0,0);
    const pixels=c.getImageData(0,0,size,size).data;
    let left=size,top=size,right=0,bottom=0;
    for(let i=3;i<pixels.length;i+=4){
      if(!pixels[i])continue;
      const x=(i>>2)%size,y=Math.floor((i>>2)/size);
      left=Math.min(x,left);right=Math.max(x,right);
      top=Math.min(y,top);bottom=Math.max(y,bottom);
    }
    const w=right-left+1,h=bottom-top+1;
    if(w<10||h<10)throw Error('Empty image '+move.id);
    const out=document.createElement('canvas');
    out.width=out.height=192;
    const ctx=out.getContext('2d'),scale=174/Math.max(w,h);
    ctx.fillStyle='#eef3ff';ctx.fillRect(0,0,192,192);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(copy,left,top,w,h,96-w*scale/2,96-h*scale/2,w*scale,h*scale);
    return out.toDataURL('image/webp',.86);
  };
`},bundle:true,format:'iife',write:false});
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:1080,height:740}});
  await page.setContent('<div style="position:fixed;left:-600px"><canvas width="500" height="500" style="width:500px;height:500px"></canvas><svg id="markers"></svg></div><main style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font:12px system-ui"></main>');
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  for(const move of moves){
    const data=await page.evaluate(m=>{
      const src=window.render(m);
      const item=document.createElement('div'),image=new Image(148,148);
      image.src=src;item.append(image,document.createElement('br'),m.rig);
      document.querySelector('main').append(item);
      return src;
    },move);
    await writeFile(`${dir}/${move.id}.webp`,Buffer.from(data.split(',')[1],'base64'));
  }
  if(process.argv[2])await page.screenshot({path:process.argv[2],fullPage:true});
} finally { await browser.close(); }
