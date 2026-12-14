import { picture,scenes } from './scenes';
import { setup } from './content';
import type { Exercise } from '../../../types/models';

export const hasGuide=(id:string)=>Object.hasOwnProperty.call(setup,id) && Object.hasOwnProperty.call(scenes,id);

export function openGuide(exercise:Pick<Exercise,'id'|'name'|'description'>, opener:HTMLElement,fi:boolean){
  if(!hasGuide(exercise.id))return;
  const [name,howFi,howEn]=setup[exercise.id];
  const title=fi?name:exercise.name;
  const dialog=document.createElement('dialog');
  dialog.className='motion-sheet';dialog.setAttribute('aria-label',title);dialog.lang=fi?'fi':'en';
  function make<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  }
  const header=make('header'), close=make('button',fi?'Sulje':'Close','secondary');
  close.type='button';close.autofocus=true;close.onclick=()=>dialog.close();
  header.append(make('h2',title),close);
  const scroll=make('div','','motion-scroll'),art=make('div','','motion-art');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',['hack-squat','lever-squat-plate-loaded'].includes(exercise.id)?'42 43 148 169':'0 0 245 215');svg.setAttribute('role','img');
  const how=fi?howFi:howEn;svg.setAttribute('aria-label',how);
  let progress=0,frame=0,top=false,elapsed=0;
  const cycleMs=4000;
  const draw=()=>{svg.innerHTML=picture(exercise.id,progress,top)};
  const controls=make('div','','motion-controls'),play=make('button'),slider=make('input');
  slider.type='range';slider.min='0';slider.max='100';slider.value='0';slider.setAttribute('aria-label',fi?'Liikkeen vaihe':'Movement phase');
  const stop=()=>{cancelAnimationFrame(frame);frame=0;play.textContent=fi?'Näytä toisto':'Play movement'};
  slider.oninput=()=>{stop();progress=Number(slider.value)/100;elapsed=Math.acos(1-2*progress)*cycleMs/(2*Math.PI);draw()};
  play.onclick=()=>{if(frame){stop();return}const start=performance.now()-(elapsed>=cycleMs?0:elapsed);play.textContent=fi?'Pysäytä':'Pause';
    const tick=(now:number)=>{elapsed=Math.max(0,Math.min(cycleMs,now-start));const f=elapsed/cycleMs;progress=(1-Math.cos(2*Math.PI*f))/2;slider.value=String(Math.round(progress*100));draw();if(f<1)frame=requestAnimationFrame(tick);else stop()};
    frame=requestAnimationFrame(tick);
  };
  const sliderLabel=make('label',fi?'Selaa liikettä':'Scrub movement','motion-phase');
  sliderLabel.append(slider);
  stop();controls.append(play,sliderLabel);art.append(svg);scroll.append(make('p',how,'motion-setup'),art,controls);
  if(exercise.id==='goblet-squat'){
    const toggle=make('button',fi?'Näytä ylhäältä':'View from above','secondary');
    toggle.onclick=()=>{top=!top;toggle.textContent=top?(fi?'Näytä sivulta':'View from side'):(fi?'Näytä ylhäältä':'View from above');svg.setAttribute('aria-label',top?(fi?'Kantapäiden väli ja jalkaterien suunta':'Heel spacing and foot direction'):how);draw()};controls.append(toggle);
  }
  const cue=exercise.description?.[fi?'fi':'en'];
  if(cue)scroll.append(make('h3',fi?'Huomioi':'Technique'),make('p',cue));
  dialog.append(header,scroll);
  const onHide=()=>{if(document.hidden)stop()};
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dialog.close()});
  dialog.addEventListener('close',()=>{stop();document.removeEventListener('visibilitychange',onHide);dialog.remove();if(opener.isConnected)opener.focus({preventScroll:true})},{once:true});
  document.addEventListener('visibilitychange',onHide);document.body.append(dialog);draw();dialog.showModal();
}
