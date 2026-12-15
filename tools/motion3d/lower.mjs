import {V,rad,up,forward,offset,joint} from './geometry.mjs';
import {footPitch} from './limits.mjs';

export const alternating=new Set(['bicycle-crunches','mountain-climbers']);
const squats=new Set(['squat','front-squat','smith-squat']);
const lunges=new Set(['lunge','dumbbell-lunge']);

export function movement(move,t,len,cycle){
  const k=move.rig, {thigh,shin,spine,upperArm:u,lowerArm:l}=len, legs=thigh+shin;
  const {depth:q}=cycle, front=k==='front-squat', smith=k==='smith-squat';
  const squat=squats.has(k), step=lunges.has(k);
  const plank=k==='plank', climb=k==='mountain-climbers', bike=k==='bicycle-crunches';
  const active=t<.5?-1:1;
  let hip,tilt,bar,headTilt,anchor,twist=0;
  // Step out before bending the front knee. The rear shoe rolls around the toe.
  const stride=Math.min(q/.43,1), sink=Math.max(0,(q-.43)/.57);
  const toe=.193;
  if(squat){
    tilt=rad(6+q*(front?14:smith?15:24));
    const rack=front?.14:-.109;
    const barZ=smith?-.211:.015;
    hip=V(0,.095+legs*((smith?.914:.964)-.427*q),smith?barZ-spine*Math.sin(tilt)-rack*Math.cos(tilt):-legs*(.057+.235*q));
    bar=offset(hip,up(tilt),spine).addScaledVector(forward(tilt),rack);
  }else if(step){
    tilt=rad(6+5*sink);
    hip=V(0,.095+legs*(.966-.134*stride-.274*sink),legs*(.332*stride+.061*sink));
  }else if(plank||climb){
    // Solve the whole straight body as a single segment between toes and shoulders.
    const length=legs+spine, arm=plank?u:u+l;
    const ankle=V(0,toe,-length*.5);
    anchor=V(0,.054,ankle.z+Math.sqrt(length**2-(.054+arm-toe)**2)+.018);
    const lean=plank?.068*q:0;
    if(plank){
      const S=joint(ankle,anchor,length,arm,V(0,1));
      tilt=Math.atan2(S.z-ankle.z,S.y-ankle.y);
      hip=offset(ankle,up(tilt),legs);
    }else{
      // Leave space under the hip for the travelling knee and shoe.
      const slope=Math.acos((thigh+.025)/legs);
      hip=offset(ankle,up(slope),legs);
      tilt=Math.acos((.054+arm-hip.y)/spine);
      anchor=offset(hip,up(tilt),spine).add(V(0,-arm));
    }
    // Keep elbows planted during the hold. A slight nod illustrates the head position.
    headTilt=tilt+lean;
  }else{
    hip=V(0,.13,.01);
    tilt=-Math.PI/2+(bike?.185:.013)+q*(bike?.21:.35);
    twist=bike?active*q*.55:0;
    headTilt=tilt+q*.17;
  }
  const axis=up(tilt),face=forward(tilt),shoulder=offset(hip,axis,spine);
  const sides=[-1,1].map(s=>{
    const H=hip.clone().add(V(.102*s));
    const S=shoulder.clone().add(V(.184*s*Math.cos(twist))).addScaledVector(face,-s*.184*Math.sin(twist));
    let K,A,E,W,footAngle=0,handAngle=0;
    if(squat){
      A=V(s*.202,.095);
      K=joint(H,A,thigh,shin,V(s*.26,0,1));
      W=bar.clone().add(V(s*(front?.347:.389)));
      E=joint(S,W,u,l,front?face:axis.clone().negate().addScaledVector(face,-.28));
    }else if(step){
      if(s===-1){
        A=V(.142*s,.095+.106*Math.sin(stride*Math.PI),legs*.862*stride);
      }else{
        footAngle=.54*stride+1.01*sink;
        A=offset(V(.142*s,0,toe),up(footAngle),.095).addScaledVector(forward(footAngle),-toe);
      }
      K=joint(H,A,thigh,shin,V(0,0,1));
      E=offset(S,V(s*.29,-1,0).normalize(),u);
      W=offset(E,V(s*.05,-1,.12).normalize(),l);
    }else if(plank||climb){
      const d=climb&&s===active?q:0;
      const slope=climb?Math.acos((thigh+.025)/legs):tilt;
      K=offset(H,up(slope-Math.min(1.71,slope-tilt+rad(136))*d),-thigh);
      const shank=Math.acos(Math.min(Math.cos(slope), (K.y-toe-.055*d)/shin));
      A=offset(K,up(shank),-shin);
      footAngle=Math.PI/2;
      const base=anchor.clone().add(V(S.x));
      if(plank){
        E=base; W=offset(E,forward(0),l);
      }else{
        W=base; E=S.clone().lerp(W,u/(u+l));
        handAngle=Math.PI/2-Math.atan2(W.z-E.z,E.y-W.y);
      }
    }else{
      if(bike){
        const d=q*(s===active?1:-1);
        K=offset(H,up(.42-.75*d),thigh);
        A=offset(K,forward(.04+.12*d),shin);
        footAngle=footPitch(K,A);
        W=offset(S,axis,.136).addScaledVector(face,.156).add(V(-s*.074));
        E=joint(S,W,u,l,V(s*.55,.84,.21));
      }else{
        A=V(.127*s,.095,thigh*1.14);
        K=joint(H,A,thigh,shin,V(0,1,1));
        E=offset(S,V(.13*s,.54,1).normalize(),u);
        W=offset(E,V(0,.28,1).normalize(),l);
      }
    }
    return {s,H,K,A,S,E,W,footAngle,handAngle};
  });
  return {hip,shoulder,sides,tilt,twist,bar,headTilt,...cycle};
}

export function equipment(root,move,len,parts,base){
  const {p,box,rod,group,metal,navy,weight,both,strut}=parts;
  if(move.rig==='dumbbell-lunge')return base(root,{...move,rig:'db-rdl'},len,parts);
  if(!squats.has(move.rig))return;
  const bar=group(root);
  rod(bar,V(-.88),V(.88),.02,metal);
  for(const s of both){
    weight(bar,V(.72*s),.16);
    if(move.rig==='smith-squat'){
      const foot=V(s*.56,.049,p.bar.z);
      box(root,foot,.105,.093,1.14,navy);
      strut(foot,V(foot.x,p.bar.y+.24,foot.z),.029,metal);
      rod(bar,V(foot.x,-.062),V(foot.x,.062),.043,navy);
    }
  }
  return pose=>bar.position.copy(pose.bar);
}
