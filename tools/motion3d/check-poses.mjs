import {test} from 'node:test';
import assert from 'node:assert/strict';
import moves from './moves.json' with {type:'json'};
import {pose,rail,dims,measurements,validate,offset,up,forward,V} from './pose.mjs';

const near=(x,y)=>assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-7,x+' != '+y);
const same=(a,b)=>near(a.distanceTo(b),0);
const samples=Array.from({length:32},(_,mask)=>Object.fromEntries(
  Object.entries(measurements).map(([k,a],i)=>[k,a[1+((mask>>i)&1)]/100])));
samples.push(dims);

test('rejects unknown rigs, extra keys and invalid durations',()=>{
  for(const delta of [{rig:'typo'},{feet:2},{seconds:-1},{stance:0},{lean:NaN}]){
    assert.throws(()=>validate({...moves[0],...delta}));
  }
});
for(const move of moves){
  test(move.id+' keeps lengths and contacts through the full cycle at all slider extremes',()=>{
    validate(move);
    for(const len of samples){
      const initial=pose(move,0,len);
      const mid=pose(move,['quadruped','dead'].includes(move.rig)?.25:.5,len);
      assert(mid.sides.some((l,j)=>['W','E','A','K','S','H'].some(k=>l[k].distanceTo(initial.sides[j][k])>.02)));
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
              if(!['dead','calf','leg-press','seated-curl'].includes(move.rig))same(l.A,ref.A);
              assert(l.W.z>=ref.W.z-1e-7);
              if(p.depth===1)assert(l.W.z>l.S.z+.4);
            }else{
              same(l.W,ref.W);
              assert(l.K.z<=ref.K.z+1e-7);
              if(p.depth===1)assert(l.A.z<l.H.z-.6);
            }
          }else{
            if(!['dead','calf','leg-press','seated-curl'].includes(move.rig))same(l.A,ref.A);
            if(p.pivot){
              same(p.pivot,initial.pivot);
              const contact=move.rig==='lever'?'shoulder':'grip';
              near(p[contact].distanceTo(p.pivot),initial[contact].distanceTo(p.pivot));
            }
            if(move.rig==='leg-press'){
              same(p.hip,initial.hip);
              same(p.shoulder,initial.shoulder);
              near(l.A.clone().sub(ref.A).cross(up(l.footAngle)).length(),0);
            }
            if(move.rig==='seated-curl')same(l.K,ref.K);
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
