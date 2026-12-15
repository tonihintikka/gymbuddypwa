import {test} from 'node:test';
import assert from 'node:assert/strict';
import moves from './moves.json' with {type:'json'};
import {pose,sampleSizes} from './pose.mjs';
import {up,forward,offset} from './geometry.mjs';

const move=id=>moves.find(m=>m.id===id);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y);
const same=(a,b)=>near(a.distanceTo(b),0);

test('push-ups pivot on the toes and keep both palms flat',()=>{
  for(const size of sampleSizes){
    const m=move('push-up'), start=pose(m,0,size);
    for(const t of [.125,.25,.375,.5]){
      const p=pose(m,t,size);
      assert.ok(p.shoulder.y<start.shoulder.y);
      for(const [i,l] of p.sides.entries()){
        same(l.A,start.sides[i].A);
        same(l.W,start.sides[i].W);
        near(l.W.y,.054);
        near(offset(l.A,forward(l.footAngle),.193).y,0);
        near(l.handAngle+Math.atan2(l.W.z-l.E.z,l.E.y-l.W.y),Math.PI/2);
        near(l.A.distanceTo(l.S),Math.hypot(size.spine+size.thigh+size.shin,.184-.102));
      }
    }
  }
});

test('both dip grips stay fixed while the feet clear the base',()=>{
  for(const size of sampleSizes){
    const chest=pose(move('dips'),.5,size), triceps=pose(move('tricep-dips'),.5,size);
    assert.ok(chest.tilt>triceps.tilt);
    for(const [id,p] of [['dips',chest],['tricep-dips',triceps]]){
      const start=pose(move(id),0,size);
      assert.ok(p.hip.y<start.hip.y);
      for(const [i,l] of p.sides.entries()){
        same(l.W,start.sides[i].W);
        assert.ok(l.E.z<l.W.z);
        const toe=offset(l.A,up(l.footAngle),-.095).addScaledVector(forward(l.footAngle),.193);
        assert.ok(toe.y>.095);
      }
    }
  }
});

test('machine handles follow the selected incline and Smith bar stays on the rails',()=>{
  for(const size of sampleSizes){
    for(const id of ['ironfit-seated-chest-press-slight-decline','primal-seated-chest-press-slight-decline','iconiq-plate-loaded-incline-chest-press','smith-bench-press']){
      const m=move(id), start=pose(m,0,size);
      let prev=start.sides[1].W;
      for(const t of [.125,.25,.375,.5]){
        const p=pose(m,t,size), {W}=p.sides[1];
        same(p.hip,start.hip);
        near(W.x,prev.x);
        if(m.rig==='flat-smith')near(W.z,prev.z);
        else assert.ok(W.z>prev.z);
        assert.ok(m.rig==='incline-press'?W.y>prev.y:W.y<prev.y);
        prev=W;
      }
    }
  }
});

test('flies keep a fixed elbow bend and bring the hands together at the right phase',()=>{
  for(const size of sampleSizes){
    for(const id of ['precor-pec-fly','dumbbell-fly','cable-fly']){
      const m=move(id), open=m.rig==='db-fly'?.5:0;
      const start=pose(m,open,size).sides[1];
      assert.ok(start.W.x>.55);
      for(const t of [.125,.25,.375,.5]){
        const {S,W}=pose(m,Math.abs(open-t),size).sides[1];
        near(start.S.distanceTo(start.W),S.distanceTo(W));
        if(t===.5)assert.ok(W.x>.04&&W.x<.127);
      }
    }
  }
});

test('decline bench supports the ankles and the close grip is narrower than a standard grip',()=>{
  for(const size of sampleSizes){
    const start=pose(move('decline-bench-press'),0,size), bottom=pose(move('decline-bench-press'),.5,size);
    assert.ok(start.shoulder.y<start.hip.y);
    same(start.sides[0].A,bottom.sides[0].A);
    const close=pose(move('close-grip-bench-press'),.5,size);
    assert.ok(close.sides[1].W.x<bottom.sides[1].W.x);
    assert.ok(close.sides[1].E.x<bottom.sides[1].E.x);
  }
});
