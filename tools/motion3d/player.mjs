import moves from './moves.json';
import {dims,measurements} from './pose.mjs';
import {stage,views} from './stage.mjs';

// A workout opens many guides. Share one WebGL context and keep the sliders in memory.
let surface;
const lengths={...dims};
function getSurface(){
  if(surface)return surface;
  const container=document.createElement('div'),canvas=document.createElement('canvas');
  const markers=document.createElementNS('http://www.w3.org/2000/svg','svg');
  container.className='motion-stage';
  markers.id='markers';
  markers.setAttribute('aria-hidden','true');
  container.append(canvas,markers);
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))return;
  surface={container,canvas,studio:stage(canvas)};
  return surface;
}

export function mount(art,id,fi,onFailure){
  const move=moves.find(m=>m.id===id);
  if(!move)return;
  const display=getSurface();
  if(!display)return;
  const {container,canvas,studio}=display;
  const events=new AbortController();
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
  const label=(a,b)=>fi?a:b;
  const make=(tag,text='',cls='')=>{
    const el=document.createElement(tag);
    el.className=cls;el.textContent=text;
    return el;
  };
  const button=(text,handler)=>{
    const b=make('button',text,'secondary');
    b.type='button';b.onclick=handler;
    return b;
  };
  let lens='Viisto',phase=0,joints=false,drag;
  const draw=()=>studio.draw(phase,joints,lens==='Ylä');
  const bar=make('div','','motion-views');
  const details=make('details','','motion-settings');
  const summary=make('summary',label('Nivelpisteet ja mittasuhteet','Joints and proportions'));
  const jointButton=button(label('Nivelpisteet','Joints'),()=>{
    joints=!joints;jointButton.setAttribute('aria-pressed',String(joints));draw();
  });
  jointButton.setAttribute('aria-pressed','false');
  const sliders=[];
  const reset=button(label('Palauta mitat','Reset sizes'),()=>{
    Object.assign(lengths,dims);
    sliders.forEach(sync=>sync());
    studio.setModel(move,lengths);draw();
  });
  const actions=make('div','','motion-adjust');
  actions.append(jointButton,reset);
  details.append(summary,actions,make('p',label(
    'Mitat muuttavat esimerkkihahmoa tämän käyttökerran ajan. Nivelpisteet ovat arvioita.',
    'Measurements adjust the example for this session. Joint positions are estimates.')));
  for(const [key,[name,min,max,hint]] of Object.entries(measurements)){
    const row=make('label'),input=make('input'),value=make('span');
    const title=fi?name:({thigh:'Thigh',shin:'Shin',spine:'Torso',upperArm:'Upper arm',lowerArm:'Forearm'})[key];
    input.type='range';input.min=min;input.max=max;input.step=.5;
    input.setAttribute('aria-label',title);
    function sync(){
      input.value=lengths[key]*100;
      input.setAttribute('aria-valuetext',input.value+' cm');
      value.textContent=title+' · '+input.value.replace('.',fi?',':'.')+' cm';
    }
    input.oninput=()=>{
      lengths[key]=Number(input.value)/100;
      sync();studio.setModel(move,lengths);draw();
    };
    sync();sliders.push(sync);
    row.append(value,make('small',fi?hint:({thigh:'Hip to knee',shin:'Knee to ankle',spine:'Hip to shoulder',upperArm:'Shoulder to elbow',lowerArm:'Elbow to wrist'})[key]),input);
    details.append(row);
  }
  const names=Object.keys(views);
  function mark(){[...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(names[i]===lens)))}
  names.forEach((name,i)=>{
    const b=button(fi?name:['Angle','Side','Front','Back','Top'][i],()=>{
      lens=name;studio.view(name);mark();draw();
    });
    if(name==='Ylä')b.setAttribute('aria-label',label('Näytä ylhäältä','View from above'));
    bar.append(b);
  });
  mark();
  const tools=make('div','','motion-zoom');
  for(const [step,text] of [[.15,label('Lähennä','Zoom in')],[-.15,label('Loitonna','Zoom out')]]){
    const b=button(step>0?'+':'−',()=>{studio.zoom(step);draw()});
    b.setAttribute('aria-label',text);tools.append(b);
  }
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',label('3D-malli. Kierrä vetämällä tai valitse kuvakulma.','3D model. Drag to rotate or choose a view.'));
  listen(canvas,'pointerdown',e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);drag=e;
  });
  listen(canvas,'pointermove',e=>{
    if(drag?.pointerId!==e.pointerId)return;
    studio.rotate(e.clientX-drag.clientX,e.clientY-drag.clientY);drag=e;
    lens=null;mark();draw();
  });
  listen(canvas,'lostpointercapture',()=>{drag=null});
  listen(canvas,'webglcontextlost',()=>{surface=undefined;onFailure()});
  const controls=art.nextElementSibling;
  const observer=new ResizeObserver(()=>{
    if(canvas.clientWidth && canvas.clientHeight && !events.signal.aborted){studio.resize();draw()}
  });
  function dispose(){
    observer.disconnect();events.abort();
    tools.remove();container.remove();bar.remove();details.remove();
    studio.release();
  }
  try{
    art.append(container);container.append(tools);
    art.after(bar);controls.after(details);
    studio.resize();studio.setModel(move,lengths);studio.view(lens);
    draw();observer.observe(canvas);
  }catch(error){dispose();throw error}
  return {dispose,duration:move.seconds*1000,draw(t){phase=t;draw()}};
}
