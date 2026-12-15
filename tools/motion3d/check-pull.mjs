import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pose,sampleSizes,validate} from './pose.mjs';
import catalog from './moves.json' with {type:'json'};
import {extraRigs} from './families.mjs';
import * as family from './pull.mjs';
const moves=catalog.filter(m=>extraRigs.get(m.rig)===family||m.id==='cable-face-pull');

const same=(a,b)=>assert.ok(a.distanceTo(b)<1e-6);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);

for(const move of moves){
  test(move.id+' keeps the grip and supports through a repetition',()=>{
    validate(move);
    for(const len of sampleSizes){
      const start=pose(move,0,len),peak=pose(move,.5,len);
      const k=move.rig,hang=k==='pull-up'||k==='chin-up';
      if(hang)assert.ok(peak.shoulder.y>start.shoulder.y+.3);
      else if(k==='rear-delt-fly')assert.ok(peak.sides[1].W.x>start.sides[1].W.x+.35);
      else if(k==='seated-cable-row'||k==='face-pull')assert.ok(peak.sides[1].W.z<start.sides[1].W.z-.12);
      else if(move.id.startsWith('lat-pulldown-'))assert.ok(peak.grip.y<start.grip.y-.3);
      else assert.ok(peak.sides[0].W.y>start.sides[0].W.y+.13);

      for(let i=0;i<=20;i++){
        const p=pose(move,i/20,len);
        for(const [j,{A,K,W,S,E,s}] of p.sides.entries()){
          const ref=start.sides[j];
          if(hang)same(W,ref.W);
          else same(A,ref.A);
          if(p.grip){
            near(W.y,p.grip.y);near(W.z,p.grip.z);near(W.x,ref.W.x);
          }
          if(k==='dumbbell-row'&&s===1){
            same(W,ref.W);same(K,ref.K);
            near(W.y-.052,K.y-.073);
          }
          if(k==='smith-row')near(W.z,ref.W.z);
          if(k==='rear-delt-fly'){
            same(S,ref.S);
            near(W.y,ref.W.y);
            near(S.distanceTo(W),ref.S.distanceTo(ref.W));
          }
          if(k==='wide-t-row'){
            same(p.pivot,start.pivot);
            near(p.pivot.distanceTo(W),start.pivot.distanceTo(ref.W));
          }
          if(k==='deadlift'||k==='sumo-deadlift'){
            assert.ok(W.y>=.215-1e-6);
            near(S.distanceTo(W),S.distanceTo(E)+E.distanceTo(W));
            assert.equal(Math.abs(W.x)<Math.abs(A.x),k==='sumo-deadlift');
            if(W.y<K.y)assert.ok(W.z>K.z+.065);
          }
        }
      }
    }
  });
}
