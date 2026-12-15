import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group, Vector3} from 'three';
import moves from './moves.json' with {type:'json'};
import {checkPose,footPitch,thrustBarRadius} from './limits.mjs';
import {joint} from './geometry.mjs';
import {model} from './model.mjs';
import {dims,pose,rail,sampleSizes,validate,offset,up,forward,V} from './pose.mjs';

import {pressPlate,pressRail} from './exercises.mjs';
const near=(x,y)=>assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-7,x+' != '+y);
const same=(a,b)=>near(a.distanceTo(b),0);


test('rejects unknown rigs, extra keys and invalid durations',()=>{
  for(const delta of [{rig:'typo'},{feet:2},{seconds:-1},{stance:0},{lean:NaN}]){
    assert.throws(()=>validate({...moves[0],...delta}));
  }
});
test('rejects a fixed horizontal shoe as the seated leg straightens',()=>{
  const move=moves.find(m=>m.rig==='seated-curl');
  const p=pose(move,0);
  const leg=p.sides[0];
  leg.footAngle=0;
  assert.throws(()=>checkPose(move,p,dims),/oikea .*nilkka/);
  leg.footAngle=footPitch(leg.K,leg.A);
  near(forward(leg.footAngle).dot(leg.A.clone().sub(leg.K)),0);
  checkPose(move,p,dims);
});

test('rejects impossible poses even when bone lengths stay constant',()=>{
  const move=moves.find(m=>m.rig==='curl');
  const invalid=(change,reason)=>{
    const p=pose(move,0);
    change(p.sides[1],p);
    assert.throws(()=>checkPose(move,p,dims),reason);
  };
  invalid(l=>{
    l.K=offset(l.H,forward(0),dims.thigh);
    l.A=offset(l.K,forward(-.15),dims.shin);
  },/vasen .*polvi/);
  invalid(l=>{l.A=offset(l.K,V(1),dims.shin)},/jalka sivulle/);
  invalid(l=>{
    l.K=offset(l.H,up(1),-dims.thigh);
    l.A=offset(l.K,up(1),-dims.shin);
  },/lonkka/);
  invalid(l=>{l.W=offset(l.E,up(.3),-dims.lowerArm)},/kyynärpää/);
  invalid(l=>{l.W=l.E.clone().lerp(l.S,dims.lowerArm/dims.upperArm)},/kyynärpää/);
  invalid(l=>{
    l.E=offset(l.S,forward(0),-dims.upperArm);
    l.W=offset(l.E,forward(0),-dims.lowerArm);
  },/olkapää/);
  invalid(l=>{l.handAngle=2},/ranne/);
  invalid((l,p)=>{p.headTilt=2},/niska/);
  invalid(l=>{l.A.y=NaN},/pituus/);
});

function barMeshGap(figure,p){
  figure.set(p);
  figure.root.updateMatrixWorld(true);
  const face=forward(p.tilt), axis=up(p.tilt), bar=p.bar;
  let gap=1e9;
  const v=new Vector3();
  figure.root.traverse(m=>{
    if(!m.isMesh||!m.geometry?.attributes?.position||!m.material?.color)return;
    const hex=m.material.color.getHex();
    // Shirt, pelvis and thighs. Hands wrap the bar on purpose.
    if(hex!==0x008f91 && hex!==0x203159)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
      if(Math.abs(v.x)>0.45)continue;
      const rel=v.clone().sub(p.hip);
      const along=rel.dot(axis), ant=rel.dot(face);
      const barAlong=bar.clone().sub(p.hip).dot(axis);
      const barAnt=bar.clone().sub(p.hip).dot(face);
      gap=Math.min(gap, Math.hypot(ant-barAnt, along-barAlong)-thrustBarRadius);
    }
  });
  return gap;
}

test('keeps the hip thrust bar on the front of the hips',()=>{
  const move=moves.find(m=>m.id==='hip-thrust');
  const figure=model(new Group(), move, dims);
  try{
    for(const t of [0,.25,.5]){
      const gap=barMeshGap(figure, pose(move,t));
      assert.ok(gap>=-5e-4, 'bar penetrates at '+t+' by '+gap);
    }
    const sunk=pose(move,.5);
    const face=forward(sunk.tilt);
    sunk.bar.addScaledVector(face, -thrustBarRadius-0.01);
    assert.ok(barMeshGap(figure, sunk)<0);
  }finally{
    figure.dispose();
  }
});

test('keeps the hip thrust hands on the bar and the elbows below the shoulders',()=>{
  const move=moves.find(m=>m.id==='hip-thrust');
  const held=pose(move,.5);
  checkPose(move,held,dims);
  const [right,left]=held.sides;
  near(right.W.y,left.W.y);
  near(right.W.z,left.W.z);
  assert.ok(left.W.x>0.2 && right.W.x<-0.2);
  const offBar=pose(move,.5);
  const moved=offBar.sides[1];
  moved.W=moved.W.clone().add(V(0,.08,-.06));
  moved.E=joint(moved.S,moved.W,dims.upperArm,dims.lowerArm,V(moved.s*1.15,-1,.08));
  assert.throws(()=>checkPose(move,offBar,dims),/tanko/);
  const folded=pose(move,.5);
  for(const l of folded.sides){
    l.E=joint(l.S,l.W,dims.upperArm,dims.lowerArm,V(0,1,0));
  }
  assert.throws(()=>checkPose(move,folded,dims),/kyynärpää taakse/);
});

test('reports the failing phase, side, joint and dimensions for a valid schema',()=>{
  const move=moves.find(m=>m.rig==='goblet');
  assert.throws(()=>validate({...move,drop:.49,lean:40,stance:.28}),
    /goblet-squat .*\d+ % .*oikea .*nilkka .*Reisi .*Sääri/);
});

for(const move of moves){
  test(move.id+' keeps lengths and contacts through the full cycle at all slider extremes',()=>{
    validate(move);
    for(const len of sampleSizes){
      const initial=pose(move,0,len);
      const mid=pose(move,['quadruped','dead','bicycle-crunches','mountain-climbers'].includes(move.rig)?.25:.5,len);
      if(move.rig==='plank')near(initial.hip.distanceTo(mid.hip),0);
      else assert(mid.sides.some((l,j)=>['W','E','A','K','S','H'].some(k=>l[k].distanceTo(initial.sides[j][k])>.02)));
      for(let i=0;i<=100;i++){
        const t=i/100, p=pose(move,t,len);
        near(p.hip.distanceTo(p.shoulder),len.spine);
        for(const [j,l] of p.sides.entries()){
          const ref=initial.sides[j];
          near(l.H.distanceTo(l.K),len.thigh);
          near(l.A.distanceTo(l.K),len.shin);
          near(l.S.distanceTo(l.E),len.upperArm);
          near(l.W.distanceTo(l.E),len.lowerArm);
          if(move.rig==='quadruped'){
            if((t<.5?-1:1)===l.s){
              same(l.K,ref.K);
              same(l.A,ref.A);
              assert(l.W.z>=ref.W.z-1e-7);
              if(p.depth===1)assert(l.W.z>l.S.z+.4);
            }else{
              same(l.W,ref.W);
              assert(l.K.z<=ref.K.z+1e-7);
              if(p.depth===1)assert(l.A.z<l.H.z-.6);
            }
          }else{
            if(!['dead','calf','leg-press','seated-curl','chest-dip','tricep-dip','push-up','pull-up','chin-up','lunge','dumbbell-lunge','mountain-climbers','bicycle-crunches','leg-extension'].includes(move.rig))same(l.A,ref.A);
            if(p.pivot){
              same(p.pivot,initial.pivot);
              const contact=move.rig==='lever'?'shoulder':'grip';
              near(p[contact].distanceTo(p.pivot),initial[contact].distanceTo(p.pivot));
            }
            if(move.rig==='leg-press'){
              near(l.footAngle,pressPlate);
              same(p.hip,initial.hip);
              same(p.shoulder,initial.shoulder);
              near(l.A.clone().sub(ref.A).cross(up(pressRail)).length(),0);
            }
            if(move.rig==='seated-curl'){
              same(l.K,ref.K);
              near(forward(l.footAngle).dot(l.A.clone().sub(l.K)),0);
            }
            if(move.rig==='calf'){
              const toe=leg=>offset(leg.A,up(leg.footAngle),-.095).addScaledVector(forward(leg.footAngle),.175);
              same(toe(l),toe(ref));
            }
            if(['bridge','thrust'].includes(move.rig))same(p.shoulder,initial.shoulder);
            if(move.rig==='goblet'){
              same(l.W,p.grip.clone().add(V(l.s*.086)));
              near(p.grip.distanceTo(p.shoulder),Math.hypot(.245,.009));
            }else if(move.rig==='sled'){
              const r=rail(move,len);
              near(p.hip.clone().sub(r.origin).dot(r.normal),0);
              same(l.W,offset(l.S,up(r.angle),.116).addScaledVector(forward(r.angle),.203).add(V(l.s*.084)));
              near(l.A.clone().sub(r.base).dot(r.dir),.095);
            }
          }
        }
      }
      const end=pose(move,1,len);
      for(const idx of [0,1]) for(const key of ['W','E','A','K','S','H'])same(initial.sides[idx][key],end.sides[idx][key]);
    }
  });
}
