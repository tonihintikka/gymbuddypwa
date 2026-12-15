import moves from './moves.json';
import {alternating} from './lower.mjs';
import {pose,dims,measurements} from './pose.mjs';
import {stage,views} from './stage.mjs';
import {setup} from '../../src/features/exercise/guides/content.ts';
import {picture} from '../../src/features/exercise/guides/scenes.ts';

const $=s=>document.querySelector(s);
const svg=path=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const measure=svg('M3 16 16 3 21 8 8 21Z M7 12l2 2m1-5 2 2m1-5 2 2');
$('#reset').innerHTML=svg('M3 11 12 3 21 11 M6 9v11h12V9 M10 20v-6h4v6');
$('#plus').innerHTML=svg('M5 12h14 M12 5v14');
$('#minus').innerHTML=svg('M5 12h14');
$('#start').innerHTML=svg('M6 4v16 M19 5 9 12l10 7Z');
$('#eye').innerHTML=svg('M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0');
const canvas=$('canvas'), line=$('#line'), panel=$('#edit');
let studio,move,t=0,speed=1,last=null,frame=0,lens='Viisto',pointer;
let lengths={...dims};
let joints=false;
$('#skeleton').innerHTML=svg('M6 17 10 8l8 6M6 14a3 3 0 1 0 .01 0M10 4a3 3 0 1 0 .01 0M18 11a3 3 0 1 0 .01 0');
function showJoints(on){
  joints=on;
  $('#skeleton').setAttribute('aria-pressed',String(joints));
  if(move)draw();
}
$('#skeleton').onclick=()=>showJoints(!joints);
const sliders={};
const title=m=>setup[m.id][0];
const number=x=>x.toLocaleString('fi-FI',{maximumFractionDigits:1});
function buttons(target,labels,choose){
  labels.forEach((label,i)=>{
    const b=document.createElement('button');
    if(target==='nav'){
      const num=document.createElement('span');
      num.className='num';num.textContent=String(i+1).padStart(2,'0');num.ariaHidden='true';
      b.append(num);
    }
    b.append(label);
    b.onclick=()=>choose(label,i);
    $(target).append(b);
  });
}
function active(target,index){
  [...$(target).querySelectorAll('button')].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
}
function draw(){
  if(studio)studio.draw(t,joints,lens==='Ylä');
  else {
    const {depth}=pose(move,t);
    $('#flat').innerHTML=`<svg viewBox="0 0 245 215" role="img" aria-label="${title(move)}">${picture(move.id,depth,lens==='Ylä')}</svg>`;
  }
}
function refresh(){
  const {phase}=pose(move,t,lengths);
  $('#phase').textContent=move.labels[phase];
  $('#time').textContent=number(t*move.seconds)+' / '+number(move.seconds)+' s';
  line.value=Math.round(t*1000);
  line.style.setProperty('--pos',(t*100)+'%');
  line.setAttribute('aria-valuetext',move.labels[phase]+', '+Math.round(t*100)+' %');
  draw();
}
function tick(now){
  if(last!==null)t=(t+(now-last)*speed/(move.seconds*1000))%1;
  last=now;
  refresh();
  frame=requestAnimationFrame(tick);
}
function play(go){
  cancelAnimationFrame(frame);
  frame=0;last=null;
  if(go)frame=requestAnimationFrame(tick);
  $('#play').innerHTML=go?svg('M9 5v14m6-14v14')+'Pysäytä':svg('M6 4 20 12 6 20Z')+'Toista';
}
function camera(name){
  lens=name;
  studio?.view(name);
  active('#views',Object.keys(views).indexOf(name));
  draw();
}
function select(i){
  play(false);
  move=moves[i];
  t=(alternating.has(move.rig)||['quadruped','dead'].includes(move.rig)) ? .25 : .5;
  $('#picker select').value=move.id;
  active('nav',i);
  $('h1').textContent=title(move);
  $('#tag').textContent={goblet:'Kahvakuula',sled:'Kelkka',quadruped:'Kehonpaino'}[move.rig]??'Liikeohje';
  $('#cue').textContent=setup[move.id][1];
  $('#focus').textContent=studio?move.focus:'Tämä esikatselu käyttää kaksiulotteista liikeohjetta.';
  studio?.setModel(move,lengths);
  camera('Viisto');
  refresh();
}
function changeSize(){
  studio?.setModel(move,lengths);
  for(const [key,{slider,out}] of Object.entries(sliders)){
    slider.value=lengths[key]*100;
    out.textContent=number(+slider.value)+' cm';
    slider.style.setProperty('--pos',((+slider.value-slider.min)/(slider.max-slider.min)*100)+'%');
  }
  refresh();
}
for(const [key,[name,min,max,detail]] of Object.entries(measurements)){
  const label=document.createElement('label');
  label.innerHTML=`<div><div class="row">${name}<output></output></div><small>${detail}</small></div>
    <input type="range" min="${min}" max="${max}" step="0.5" aria-label="${name} (cm)">`;
  const slider=label.querySelector('input'),out=label.querySelector('output');
  slider.oninput=()=>{lengths[key]=Number(slider.value)/100;changeSize();};
  sliders[key]={slider,out};
  $('#sizes').append(label);
}
function edit(show){
  if(show)play(false);
  panel.hidden=!show;
  $('#open').setAttribute('aria-expanded',String(show));
  $('#open').innerHTML=measure+(show?'Sulje mitat':'Muuta mittoja');
  if(show){
    showJoints(true);
    changeSize();
  }
}
$('#open').onclick=()=>edit(panel.hidden);
$('#done').onclick=()=>{edit(false);$('#open').focus();};
$('#defaults').onclick=()=>{lengths={...dims};changeSize();};
$('#play').onclick=()=>play(!frame);
$('#start').onclick=()=>{play(false);t=0;refresh();};
$('#speed').onclick=()=>{
  speed=speed===1?.5:speed===.5?.25:1;
  $('#speed').textContent=speed.toLocaleString('fi-FI')+'×';
};
line.oninput=()=>{play(false);t=Number(line.value)/1000;refresh();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')edit(false);});
function rotate(x,y){
  studio?.rotate(x,y);
  lens='';active('#views',-1);
  draw();
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  pointer=e;
};
canvas.onpointermove=e=>{
  if(pointer?.pointerId!==e.pointerId)return;
  rotate(pointer.clientX-e.clientX,e.clientY-pointer.clientY);
  pointer=e;
};
canvas.onlostpointercapture=()=>{pointer=null;};
canvas.onkeydown=e=>{
  const delta={ArrowLeft:[12,0],ArrowRight:[-12,0],ArrowDown:[0,-12],ArrowUp:[0,12]}[e.key];
  if(delta){e.preventDefault();rotate(...delta);}
};
$('#reset').onclick=()=>camera('Viisto');
$('#plus').onclick=()=>{studio.zoom(.15);draw();};
$('#minus').onclick=()=>{studio.zoom(-.15);draw();};
function fallback(){
  play(false);
  studio=null;
  $('#markers').replaceChildren();
  edit(false);
  canvas.hidden=true;
  $('#flat').hidden=false;
  for(const s of ['.tools','#views','#open'])$(s).hidden=true;
  $('#hint').textContent='2D-ohje';
  $('footer').textContent='3D-näkymä ei ole käytettävissä tässä selaimessa.';
  $('#focus').textContent='Tämä esikatselu käyttää kaksiulotteista liikeohjetta.';
  if(move)draw();
}
buttons('nav',moves.map(title),(_,i)=>select(i));
const picker=$('#picker select');
for(const m of [...moves].sort((a,b)=>title(a).localeCompare(title(b),'fi'))){
  picker.add(new Option(title(m),m.id));
}
picker.onchange=()=>{
  select(moves.findIndex(m=>m.id===picker.value));
  const active=$('nav button[aria-pressed=true]');
  $('nav').scrollLeft+=active.getBoundingClientRect().left-$('#picker').getBoundingClientRect().right-10;
};
buttons('#views',Object.keys(views),camera);
$('#hint').innerHTML=svg('M9 5 12 2l3 3M5 9l-3 3 3 3m14-6 3 3-3 3M9 19l3 3 3-3M12 2v20M2 12h20')+'Kierrä vetämällä';
$('footer').textContent='3D-kokeilu · Hahmo havainnollistaa liikettä. Se ei arvioi suoritustasi.';
edit(false);
try {
  if(canvas.getContext('webgl2',{alpha:true,antialias:true}))studio=stage(canvas);
  else fallback();
} catch(error){console.warn(error);fallback();}
canvas.addEventListener('webglcontextlost',fallback);
select(0);
new ResizeObserver(()=>{if(canvas.isConnected && studio){studio.resize();draw();}}).observe($('.stage'));
