import {test} from 'node:test';
import assert from 'node:assert/strict';
import catalog from './moves.json' with {type:'json'};
import {extraRigs} from './families.mjs';
import * as family from './limbs.mjs';
import {pose,sampleSizes,validate} from './pose.mjs';
import {rad,forward,up,offset} from './geometry.mjs';

const moves=catalog.filter(m=>extraRigs.get(m.rig)===family);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y);
function checkMovement(m){
  validate(m);
  for(const len of sampleSizes){
    const start=pose(m,0,len),peak=pose(m,.5,len);
    for(let i=0;i<=50;i++){
      const p=pose(m,i/50,len);
      for(const [j,{S,E,W,A,K,footAngle}] of p.sides.entries()){
        const a=start.sides[j],b=peak.sides[j];
        near(S.distanceTo(a.S),0);
        if(m.rig==='leg-extension'){
          near(a.K.distanceTo(K),0);
          near(forward(footAngle).dot(A.clone().sub(K)),0);
          assert(offset(A,up(footAngle),-.095).addScaledVector(forward(footAngle),-.093).y>0);
          assert(b.A.z>a.A.z+.25 && b.A.y>a.A.y+.25);
          near(a.W.distanceTo(W),0);
        }else if(m.rig==='front-raise'){
          const bend=E.clone().sub(S).angleTo(W.clone().sub(E));
          assert(bend>rad(8)&&bend<rad(13));
          assert(W.z>S.z+.14 && Math.abs(b.W.y-S.y)<.02 && b.W.z>S.z+.44);
        }else if(m.rig==='smith-shoulder-press'){
          near(W.z,a.W.z);
          near(W.x,a.W.x);
          assert(b.W.y>a.W.y+.28);
        }else if(m.rig==='machine-lateral-raise'){
          const bend=E.clone().sub(S).angleTo(W.clone().sub(E));
          assert(bend>rad(20)&&bend<rad(120));
          assert(a.W.y<S.y-.32 && Math.abs(b.W.y-S.y)<.25);
          assert(Math.abs(b.W.x)>Math.abs(a.W.x)+.28);
          near(W.z,a.W.z);
        }else if(m.rig==='cable-lateral-raise'){
          if(j===0)near(W.distanceTo(a.W),0);
          else assert(b.W.x>a.W.x+.35 && b.W.z>S.z+.15);
        }else{
          near(E.distanceTo(a.E),0);
          if(m.rig==='rope-tricep-pushdown'){
            assert(Math.abs(b.W.x)>Math.abs(a.W.x)+.1 && b.W.y<a.W.y-.2);
          }else if(m.rig.includes('curl')){
            assert(b.W.y>a.W.y+.25);
          }else{
            assert(b.W.y<a.W.y-.16 && b.W.z<S.z-.17);
          }
        }
      }
    }
  }
}

for(const m of moves)test(m.id+' follows its prescribed path',()=>checkMovement(m));
