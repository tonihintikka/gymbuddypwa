import {extraRigs} from './families.mjs';
import {alternating} from './lower.mjs';
import {checkPose,footPitch} from './limits.mjs';
import {movement,otherRigs} from './exercises.mjs';
import {V,rad,up,forward,offset,joint} from './geometry.mjs';
export {V,rad,up,forward,offset,joint} from './geometry.mjs';
export const dims = { thigh: .455, shin: .445, spine: .525, upperArm: .295, lowerArm: .275 };
export const measurements = {
  thigh:['Reisi',37,54,'Lonkasta polveen'],
  shin:['Sääri',36,52,'Polvesta nilkkaan'],
  spine:['Vartalo',43,62,'Lonkasta olkapäähän'],
  upperArm:['Olkavarsi',24,36,'Olkapäästä kyynärpäähän'],
  lowerArm:['Kyynärvarsi',22,34,'Kyynärpäästä ranteeseen']
};
const schemas = {
  goblet: {stance:[.28,.6], toeOut:[0,40], drop:[.25,.49], lean:[12,40]},
  sled: {stance:[.3,.55], toeOut:[0,35], travel:[.25,.45], railAngle:[28,50]},
  quadruped: {},
  ...Object.fromEntries([...otherRigs,...extraRigs.keys()].map(rig=>[rig,{}])),
  lever: {stance:[.28,.6], toeOut:[0,40]}
};

// Exercise the nominal pose and every combination of slider endpoints.
export const sampleSizes=[dims,...Array.from({length:32},(_,mask)=>Object.fromEntries(
  Object.entries(measurements).map(([k,a],i)=>[k,a[1+((mask>>i)&1)]/100])))];

export function validate(move) {
  const fields = Object.hasOwn(schemas,move.rig) && schemas[move.rig];
  if (!fields || !/^[a-z0-9-]+$/.test(move.id) || !Array.isArray(move.labels) ||
      move.labels.length !== 4 || ![...move.labels, move.focus].every(s => typeof s === 'string' && s.trim())) {
    throw Error('Tarkista liiketunniste, malli ja ohjetekstit.');
  }
  for (const [k,[min,max]] of Object.entries({seconds:[2,20], ...fields})) {
    if (!Number.isFinite(move[k]) || move[k]<min || move[k]>max) throw Error(move.id+' / '+k);
  }
  for(const key of Object.keys(move)){
    if(!['id','rig','seconds','labels','focus',...Object.keys(fields)].includes(key)) throw Error('Tuntematon kenttä: '+key);
  }
  for(const size of sampleSizes){
    for(let i=0;i<=100;i++){
      try{
        checkPose(move,pose(move,i/100,size),size);
      }catch(error){
        const cm=Object.entries(size).map(([k,v])=>measurements[k][0]+' '+(v*100).toFixed(1)).join(', ');
        throw Error(move.id+' / '+i+' % / '+error.message+' / '+cm+' cm',{cause:error});
      }
    }
  }
}

export function rail(move, lengths=dims) {
  const angle = -rad(move.railAngle);
  const dir = up(angle), normal = forward(angle);
  const base = V(0,.29,.35);
  // Keep a small bend at the top even with short legs.
  const span = (lengths.thigh + lengths.shin)*.976;
  const extension = Math.sqrt(span**2 - .285**2 - (move.stance/2-.102)**2);
  const origin = offset(base,dir,.095+extension).addScaledVector(normal,-.285);
  return {angle,dir,normal,base,origin};
}

export function pose(move,t,lengths=dims) {
  const { thigh, shin, spine, upperArm, lowerArm } = lengths;
  const scale = (thigh+shin)/(dims.thigh+dims.shin);
  const bird = move.rig==='quadruped', hack = move.rig==='sled';
  const cycle = bird || move.rig==='dead' || alternating.has(move.rig) ? (t*2)%1 : t;
  const phase = cycle<.025 || cycle>.975 ? 0 : cycle<.44 ? 1 : cycle<.56 ? 2 : 3;
  const q = Math.min(1,Math.min(cycle,1-cycle)/.46);
  const depth = q*q*(3-2*q);
  const family=extraRigs.get(move.rig);
  if(family)return family.movement(move,t,lengths,{phase,depth},movement);
  if(!bird && !hack && move.rig!=='goblet')return movement(move,t,lengths,{phase,depth});
  let tilt, hip, platform=0, ankleBase=V(0,.095,0);
  if (bird) {
    hip = V(0,.073+thigh,-.18);
    // If the arms are long, reach slightly forward with the supporting
    // hands instead of pitching the pelvis up past the extended leg.
    tilt = Math.acos(Math.min(Math.sin(rad(17)),(upperArm+lowerArm+.054-hip.y)/spine));
  } else if (hack) {
    const r=rail(move,lengths);
    hip=offset(r.origin,r.dir,-depth*move.travel*scale);
    tilt=platform=r.angle;
    ankleBase=offset(r.base,r.dir,.095);
  } else {
    tilt = rad(5+depth*(move.lean-5));
    hip = V(0,.095+scale*(.867-depth*move.drop),scale*(-.046-.245*depth));
  }
  const axis=up(tilt), face=forward(tilt);
  const shoulder=offset(hip,axis,spine);
  const grip=offset(shoulder,face,.245).addScaledVector(axis,.009);
  const sides=[-1,1].map(s=>{
    const H=hip.clone().add(V(.102*s));
    const S=shoulder.clone().add(V(.184*s));
    let K,A,E,W,footAngle=platform,handAngle=0;
    if(bird){
      const reach=(t<.5?-1:1)===s;
      const arm=reach?depth:0, leg=reach?0:depth;
      const support=Math.acos(Math.min(1,(shoulder.y-.054)/(upperArm+lowerArm)));
      const armAngle=support*(1-arm)+arm*(Math.PI/2+.065);
      const reachAngle=Math.min(Math.PI/2+.055,tilt+rad(15));
      const thighAngle=leg*reachAngle;
      const shinAngle=.23*(1-leg)+leg*(reachAngle-Math.PI/2);
      K=offset(H,up(thighAngle),-thigh);
      A=offset(K,forward(shinAngle),-shin);
      footAngle=footPitch(K,A,rad(38-22*leg));
      // Open palm rests flat, then straightens relative to the forearm.
      handAngle=(Math.PI/2-support)*(1-arm);
      E=offset(S,up(-armAngle),-upperArm);
      W=offset(E,up(-armAngle),-lowerArm);
    }else{
      A=ankleBase.clone().add(V(s*move.stance/2));
      K=joint(H,A,thigh,shin,forward(platform).add(V(s*.29)));
      W=hack ? offset(S,axis,.116).addScaledVector(face,.203).add(V(s*.084))
             : grip.clone().add(V(.086*s));
      E=joint(S,W,upperArm,lowerArm,offset(V(s*.24),axis,-1).addScaledVector(face,.65));
    }
    return {s,H,S,K,A,E,W,footAngle,handAngle};
  });
  return {hip,shoulder,tilt,grip,sides,phase,depth};
}
