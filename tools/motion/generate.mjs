import { readFile, writeFile } from 'node:fs/promises';
import { rigs } from './rigs.mjs';

const fail = message => { throw new Error(message); };
function fields(value, names, context) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(context+' tarvitsee JSON-objektin.');
  for (const key of Object.keys(value)) if (!names.includes(key)) fail(context+': tuntematon kenttä '+key+'. Sallitut: '+names.join(', '));
  for (const key of names) if (!Object.hasOwn(value,key)) fail(context+': lisää kenttä '+key);
}
function phrase(value, name) {
  if (typeof value !== 'string' || !value.trim() || value.length > 300) fail(name+' tarvitsee 1–300 merkin tekstin.');
}
function validate(spec) {
  fields(spec,['rig','title','cue','source','steps'],'Liike');
  if (typeof spec.rig !== 'string' || !Object.hasOwn(rigs,spec.rig)) fail('Tuntematon rig. Vaihtoehdot: '+Object.keys(rigs).join(', ')+'. Jos liike ei vastaa niitä, pyydä uusi liikemalli.');
  for (const key of ['title','cue','source']) phrase(spec[key],key);
  const rig=rigs[spec.rig], poses=Object.keys(rig.poses);
  if (!Array.isArray(spec.steps) || spec.steps.length<3 || spec.steps.length>12) fail('steps: anna 3–12 vaihetta alusta paluuseen.');
  spec.steps.forEach((s,i)=>{
    const at='steps['+i+']';
    fields(s,['pose','label','ms'],at);
    if (!poses.includes(s.pose)) fail(at+'.pose: valitse '+poses.join(', '));
    phrase(s.label,at+'.label');
    if (!Number.isInteger(s.ms) || (i===0 ? s.ms!==0 : s.ms<150 || s.ms>10000)) fail(at+'.ms: alkuasento 0, muut vaiheet 150–10000 ms.');
  });
  const sequence=spec.steps.map(s=>s.pose);
  if (sequence[0]!==poses[0] || sequence.at(-1)!==poses[0] || new Set(sequence).size<2) fail('Aloita ja lopeta asennossa '+poses[0]+' ja käy toisessa asennossa.');
  return rig;
}
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function still(spec,rig,step,view) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${rig.view}" role="img"><title>${escape(spec.title+' · '+step.label)}</title><desc>${escape(spec.cue)}</desc>${(view==='top'?rig.top:rig.draw)(rig.poses[step.pose])}</svg>`;
}
async function run([cmd,file,out,stepIndex,viewArg,...extra]) {
  if (cmd==='list') { for(const [id,r] of Object.entries(rigs)) console.log(id+' | '+r.title+' | '+Object.keys(r.poses).join(', ')); return; }
  if (!['check','html','svg'].includes(cmd) || !file || extra.length || (cmd!=='svg' && (stepIndex!==undefined || viewArg!==undefined)) || (cmd==='check' && out)) fail('Käyttö: list | check RESEPTI | html RESEPTI TULOS.html | svg RESEPTI TULOS.svg [vaihe, alkaen 1] [default|top]');
  const spec=JSON.parse(await readFile(file,'utf8')), rig=validate(spec);
  if (cmd==='check') { console.log('OK: '+spec.title); return; }
  if (!out?.endsWith('.'+cmd)) fail('Anna tulostiedosto, jonka pääte on .'+cmd);
  let result;
  if(cmd==='svg') {
    const index=Number(stepIndex??1)-1;
    if(!Number.isInteger(index)||!spec.steps[index]) fail('Valitse vaihe 1–'+spec.steps.length);
    const view=viewArg??'default';
    if(view!=='default' && !(view==='top' && rig.top)) fail('Tälle mallille sallitut näkymät: default'+(rig.top?', top':''));
    result=still(spec,rig,spec.steps[index],view);
  } else {
    const template=await readFile(new URL('./player.html',import.meta.url),'utf8');
    // Keep the preview self-contained. Only the selected library entry is invoked.
    const library=await readFile(new URL('./rigs.mjs',import.meta.url),'utf8');
    const data=JSON.stringify(spec).replaceAll('<','\\u003c');
    result=template.replace('/* MOTION_DATA */',()=> 'const spec='+data+';\n'+library.replace('export const rigs','const rigs'));
  }
  await writeFile(out,result,{flag:'wx'});
  console.log(out);
}
run(process.argv.slice(2)).catch(e=>{console.error(e.code==='EEXIST'?'Tulostiedosto on jo olemassa. Valitse uusi nimi.':e.message);process.exitCode=1;});
