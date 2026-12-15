import {build} from 'esbuild';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {validate} from './pose.mjs';
import moves from './moves.json' with {type:'json'};

// Read the same TypeScript tables as the live app without executing the application.
const catalog=await build({stdin:{
  contents:"export {setup} from '../../src/features/exercise/guides/content.ts'; export {scenes,picture} from '../../src/features/exercise/guides/scenes.ts';",
  resolveDir:process.cwd()
},bundle:true,format:'esm',write:false});
const {setup,scenes,picture}=await import('data:text/javascript;base64,'+Buffer.from(catalog.outputFiles[0].contents).toString('base64'));
const kits={goblet:'goblet',sled:'hack',quadruped:'bird',overhead:'barbell',rdl:'barbell','db-rdl':'dumbbell',curl:'dumbbell',lateral:'front-raise','close-row':'t-row'};
const used=new Set();
for(const move of moves){
  validate(move);
  for(const t of [0,.5,1]){
    const svg=picture(move.id,t);
    if(!svg||/NaN|undefined|Infinity/.test(svg))throw Error('Virheellinen SVG-kuva '+move.id);
  }
  if(!setup[move.id] || scenes[move.id]?.kit!==(kits[move.rig]??move.rig) || used.has(move.id)) {
    throw Error('Tarkista liiketunniste ja väline: '+move.id);
  }
  used.add(move.id);
}

const {outputFiles:[js]}=await build({entryPoints:['main.mjs'],bundle:true,minify:true,format:'iife',write:false});
const license=await readFile('node_modules/three/LICENSE','utf8');
const template=await readFile('index.html','utf8');
const html=template.replace('/*BUNDLE*/',()=> '/*! Three.js\n'+license+'*/\n'+js.text.replaceAll(/<\/script/gi,'<\\/script'));
await mkdir('dist',{recursive:true});
await writeFile('dist/gymtrack-3d.html',html);
console.log('dist/gymtrack-3d.html',Buffer.byteLength(html),'bytes, gzip',gzipSync(html).length);
