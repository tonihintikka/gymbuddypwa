import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pose,sampleSizes,forward,up,offset} from './pose.mjs';
import moves from './moves.json' with {type:'json'};
import * as lower from './lower.mjs';
import {extraRigs} from './families.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
for(const move of moves.filter(m=>extraRigs.get(m.rig)===lower)){
  test(move.id+' keeps supports and clears the floor',()=>{
    for(const len of sampleSizes){
      const initial=pose(move,0,len);
      for(let i=0;i<=100;i++){
        const t=i/100,p=pose(move,t,len);
        if(p.bar){
          for(const {W} of p.sides){near(W.y,p.bar.y);near(W.z,p.bar.z)}
          if(move.rig==='smith-squat')near(p.bar.z,initial.bar.z);
        }
        for(const [j,l] of p.sides.entries()){
          const ref=initial.sides[j];
          assert(l.K.y>.067&&l.E.y>.045&&l.W.y>.045);
          const heel=offset(l.A,up(l.footAngle),-.095);
          const toe=offset(heel,forward(l.footAngle),.193);
          assert(toe.y>=-1e-6&&offset(heel,forward(l.footAngle),-.093).y>=-1e-6);
          if(move.rig.includes('lunge')&&l.s===1){near(toe.y,0);near(toe.z,.193)}
          if(move.rig==='plank'){near(l.E.y,.054);near(l.A.distanceTo(ref.A),0);near(l.W.distanceTo(ref.W),0)}
          if(move.rig==='mountain-climbers'){near(l.W.distanceTo(ref.W),0);near(l.W.y,.054)}
        }
      }
      if(lower.alternating.has(move.rig)){
        for(const t of [.25,.75]){
          const [a,b]=pose(move,t,len).sides;
          if(move.rig==='mountain-climbers')assert((t===.25?a:b).K.z>(t===.25?b:a).K.z);
          if(move.rig==='bicycle-crunches'){
            const [lifted,opposite]=t===.25?[a,b]:[b,a];
            assert(lifted.K.distanceTo(opposite.S)<opposite.K.distanceTo(lifted.S));
          }
        }
      }
    }
  });
}
