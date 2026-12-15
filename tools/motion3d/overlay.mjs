import {toeOut} from './geometry.mjs';
import {V,rad} from './pose.mjs';

export function overlay(svg,camera,move,p,joints,overhead){
  const showFeet=overhead && ['goblet','lever','sled','squat','front-squat','smith-squat','sumo-deadlift'].includes(move.rig);
  if (!showFeet && !joints) {
    if(svg.hasChildNodes())svg.replaceChildren();
    return;
  }
  const {clientWidth:w,clientHeight:h}=svg;
  const xy=point=>{
    const loc=point.clone().project(camera);
    return [((1+loc.x)*w/2).toFixed(1),((1-loc.y)*h/2).toFixed(1)];
  };
  const path=ps=>ps.map(v=>xy(v).join(',')).join(' ');
  let html='';
  if (joints){
    const lines=[[p.sides[0].H,p.sides[1].H],[p.sides[0].S,p.sides[1].S],[p.hip,p.shoulder]];
    for(const limb of p.sides)lines.push([limb.A,limb.K,limb.H],[limb.W,limb.E,limb.S]);
    html+=lines.map(ps=>`<polyline points="${path(ps)}" stroke="white" opacity=".8" fill="none" stroke-width="2.2"/>`).join('');
    for(const l of p.sides)for(const key of ['S','E','W','H','K','A']){
      const [x,y]=xy(l[key]);
      html+=`<circle cx="${x}" cy="${y}" r="5" stroke="#13264f" stroke-width="1.25" fill="white"/>
        <circle cx="${x}" cy="${y}" r="3" fill="${l.s===1?'#ff8b38':'#00b0ac'}"/>`;
    }
  }
  if(showFeet){
    const heels=[];
    for(const l of p.sides){
      const shoe=(x,z)=>V(x,0,z).applyAxisAngle(V(0,1),rad(toeOut(move)*l.s)).add(l.A);
      heels.push(shoe(0,-.045));
      const points=[[0,-.09],[.05,-.067],[.052,.09],[.043,.18],[0,.195],[-.046,.18],[-.054,.09],[-.049,-.067]];
      html+=`<polygon points="${path(points.map(([x,z])=>shoe(x,z)))}" stroke="white" stroke-width="2" fill="#263d7f" fill-opacity=".85" stroke-linejoin="round"/>
        <polyline points="${path([shoe(0,-.035),shoe(0,.14),shoe(.024,.095),shoe(0,.14),shoe(-.024,.095)])}" stroke="#78ffdf" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
    }
    html+=`<polyline points="${path(heels)}" stroke="#ff9a51" stroke-dasharray="4 3" stroke-width="2.5"/>`;
  }
  svg.innerHTML=html;
}
