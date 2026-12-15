// Coordinates are in metres. +Y is up, +Z is the direction a standing figure faces.
import {footPitch} from './limits.mjs';
import { V, up, forward, offset, rad, joint } from './geometry.mjs';

// The sled travels along the rail. The footplate has its own fixed pitch.
export const pressRail=rad(46);
export const pressPlate=pressRail-Math.PI+rad(18);
export const romanPlate=rad(29);

export const families={
  bench:['barbell-bench','dumbbell-bench','incline-bench','smith'],
  row:['t-row','close-row','supported-row'],
  hinge:['rdl','db-rdl'],
  seated:['pulldown','seated-press','seated-curl'],
  floor:['dead','bridge','thrust']
};
export const otherRigs=[...Object.values(families).flat(),'overhead','face-pull','pushdown',
  'curl','lateral','pallof','lever','leg-press','calf','extension'];

export function movement(move,t,len,cycle) {
  const {rig:k}=move, {depth:q}=cycle;
  const {thigh,shin,spine,upperArm:u,lowerArm:l}=len;
  const legs=thigh+shin, reach=u+l;
  const bench=families.bench.includes(k), row=families.row.includes(k);
  const hinge=families.hinge.includes(k), seated=families.seated.includes(k);
  const bridge=k==='bridge'||k==='thrust';
  const low=k==='thrust'?.23:.127;
  let tilt=0, hip=V(0,.095+legs*.979,-.04), platform=0, ankle=V(0,.095);
  let pivot, handle, headTilt;
  if(bench || seated){
    hip=V(0,.095+shin,0);
    ankle.z=thigh;
    tilt=bench ? (k==='smith'||k==='incline-bench'?-rad(56):-Math.PI/2) : -.075;
  } else if(hinge || row){
    const f=row?1:q;
    tilt=rad(5+(row?48:57)*f);
    hip=V(0,.095+legs*(.974-(row?.185:.116)*f),-legs*(.05+.285*f));
  } else if(k==='calf'){
    platform=.46*q;
    const toe=V(0,0,.175);
    ankle=offset(toe,up(platform),.095).addScaledVector(forward(platform),-.175);
    hip=ankle.clone().add(V(0,legs*.98,-.015));
  } else if(bridge){
    // Pivot about the upper back while the heels stay planted.
    const height=k==='thrust'?.115+shin:.127;
    const raised=k==='thrust' ? height : height+spine*.43;
    const y=low+q*(raised-low);
    tilt=-Math.PI/2-Math.asin((y-height)/spine);
    hip=offset(V(0,height,-spine),up(tilt),-spine);
    ankle.z=thigh*.88;
    headTilt=k==='thrust'?-1.07:-Math.PI/2;
  } else if(k==='dead'){
    hip=V(0,.127,0);
    tilt=-Math.PI/2;
  } else if(k==='extension'){
    const dir=up(rad(41));
    platform=romanPlate;
    ankle=V(0,.095*Math.cos(platform)+.193*Math.sin(platform)+.03,-.49);
    hip=offset(ankle,dir,legs*.993);
    tilt=rad(41+62*q);
  } else if(k==='leg-press'){
    tilt=-rad(50);
    platform=pressPlate;
    hip=V(0,.33,-.43);
    ankle=offset(hip,up(pressRail),legs*(.974-.29*q));
  } else if(k==='lever'){
    // Shoulder contact follows a circle around the fixed axle behind the lifter.
    ankle.z=.062;
    const raised=V(0,.095+.967*legs,-.055).addScaledVector(up(.14),spine);
    pivot=raised.clone().add(V(0,-.24,-1.02));
    const a=rad(24*q);
    tilt=.14+.36*q;
    const top=offset(pivot,up(a),.24).addScaledVector(forward(a),1.02);
    hip=offset(top,up(tilt),-spine);
  }

  const axis=up(tilt), face=forward(tilt);
  const shoulder=offset(hip,axis,spine);
  if(row){
    pivot=V(0,.065,-1.04);
    const wide=k==='close-row'?.075:.26;
    const low=shoulder.clone().add(V(0,-Math.sqrt((reach*.97)**2-(wide-.184)**2-.075**2),.075));
    const radius=low.distanceTo(pivot);
    const angle=Math.atan2(low.y-pivot.y,low.z-pivot.z)+q*reach*.52/radius;
    handle=offset(pivot,forward(-angle),radius);
  }
  const sides=[-1,1].map(s=>{
    const H=hip.clone().add(V(.102*s));
    const S=shoulder.clone().add(V(.184*s));
    let A=ankle.clone().add(V(((move.stance??.328)/2)*s)),K,E,W;
    let footAngle=platform,handAngle=0;
    const side=V(s,0,0);
    const sameSide=(t<.5?-1:1)===s;
    if(k==='dead'){
      const d=sameSide?0:q;
      K=offset(H,up(d*1.41),thigh);
      A=offset(K,forward(0),shin);
      footAngle=footPitch(K,A);
    }else if(k==='seated-curl'){
      K=H.clone().add(V(0,0,thigh));
      const bend=.09+q*(Math.PI/2-.09);
      A=offset(K,forward(bend),shin);
      footAngle=footPitch(K,A);
    }else{
      if(seated||bench){A.x=s*.161;}
      const pole=k==='leg-press'?V(.23*s,1,-1):V(.25*s,bridge||bench||seated?1:.2,1);
      K=joint(H,A,thigh,shin,pole);
    }

    // Fixed hand contacts use inverse kinematics. Unloaded arcs rotate at the joint.
    function arms(a,b) {E=offset(S,a.normalize(),u); W=offset(E,b.normalize(),l);}
    function hold(target,pole){ W=target; E=joint(S,W,u,l,pole); }
    if(bench){
      const db=k==='dumbbell-bench', flat=tilt===-Math.PI/2;
      const width=db?.201+.142*q:.338;
      const dz=k==='smith'?.103:(.025+(flat?.155:.112)*q);
      const h=Math.sqrt((reach*.977)**2-(width-.184)**2-dz*dz);
      const y=h*(1-q)+(db?.13:flat?.17:.14)*q;
      hold(S.clone().add(V((width-.184)*s,y,dz)),V(s*.9,-.85,.78));
    }else if(row){
      hold(handle.clone().add(V((k==='close-row'?.075:.26)*s)),V(.24*s,.23,-1));
    }else if(hinge){
      const z=hip.z*.13+.126;
      const dz=z-S.z;
      const dx=(k==='db-rdl'?.265:.253)-.184;
      const dy=Math.sqrt((reach*.995)**2-dz*dz-dx*dx);
      hold(S.clone().add(V(dx*s,-dy,dz)),V(.26*s,0,-1));
    }else if(k==='overhead'||k==='seated-press'||k==='pulldown'){
      const pull=k==='pulldown', db=k==='seated-press';
      const f=pull?1-q:q;
      const w=db?.355-.151*f:pull?.39:.303;
      const dz=db?.09:.23-.19*f**3;
      const y=Math.sqrt((reach*.974)**2-(w-.184)**2-dz*dz);
      hold(S.clone().add(V((w-.184)*s,(pull?-.05:.075)*(1-f)+y*f,dz)),V(s*(db?1:.55),-1,.21));
    }else if(k==='curl'||k==='pushdown'){
      const curl=k==='curl';
      const a=curl?.07+.19*q:.12;
      const b=curl?.12+2.2*q:1.9-1.77*q;
      arms(V(s*.22,-Math.cos(a),Math.sin(a)),V(0,-Math.cos(b),Math.sin(b)));
    }else if(k==='calf'){
      arms(V(s*.22,-1,0),V(s*.035,-1,.105));
    }else if(k==='lateral'){
      const a=.165+1.399*q;
      arms(V(s*Math.sin(a),-Math.cos(a),.07),V(s*Math.sin(a-.11),-Math.cos(a-.11),.26));
    }else if(k==='face-pull'){
      const dx=(.09+.186*q)-.184;
      const z=.976*Math.sqrt(reach**2-dx**2)*(1-q)+.157*q;
      hold(S.clone().add(V(s*dx,.132*q,z)),V(s,.12,-.2));
    }else if(k==='pallof'){
      const dz=.183*(1-q)+Math.sqrt((reach*.97)**2-.142**2-.09**2)*q;
      hold(S.clone().add(V(-s*.142,-.09,dz)),V(.4*s,-1,0));
    }else if(k==='dead'){
      const a=sameSide?q:0;
      arms(up(-1.41*a),up(-1.41*a));
    }else if(bridge&&k==='bridge'){
      arms(V(s*.28,-.056,1),V(s*.1,-.16,1));
    }else if(k==='lever'){
      hold(S.clone().add(V(.074*s,.082,.211)),V(.32*s,-1,.66));
    }else if(k==='extension'){
      hold(offset(S,face,.184).addScaledVector(axis,-.089).addScaledVector(side,-.19),offset(side,axis,-1.65));
    }else if(k==='thrust'){
      // Shoulders stay on the bench, so the arms use world directions and do not
      // swing up as the hips rise. The upper arm lies along the pad toward the
      // feet and the forearm folds out to the front edge. A pole above the chest
      // bends the elbow back over the shoulder.
      arms(V(s*.14,-.29,.95),V(s*.96,.04,-.28));
    }else{
      // Hands hold the seat handles.
      hold(offset(S,axis,-reach*.84).addScaledVector(face,.1).addScaledVector(side,.075),V(s*.4,.04,-1));
    }
    return {s,H,S,K,A,E,W,footAngle,handAngle};
  });
  return {hip,shoulder,tilt,headTilt,grip:handle,pivot,sides,...cycle};
}
