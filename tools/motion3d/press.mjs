import {V,rad,up,forward,offset,joint} from './geometry.mjs';
import {footPitch} from './limits.mjs';

const dips=k=>k==='chest-dip'||k==='tricep-dip';
const chest=k=>k==='decline-press'||k==='incline-press';
const fly=k=>k==='db-fly'||k==='cable-fly'||k==='pec-fly';
const incline=k=>k==='incline-db-bench';
const machines=k=>k==='pec-fly'||chest(k);

// The press follows an arc around a fixed overhead pivot. Position the pivot
// from the direction of travel so the model needs no brand-specific dimensions.
function handles(k,shoulder,reach,q){
  const high=k==='incline-press';
  const start=shoulder.clone().add(V(0,-.074,.183));
  const radius=1.05, end=reach*.91;
  const dz=.5*(end-start.z+shoulder.z);
  const mid=high?.38:-.238;
  const sweep=Math.asin(dz/(radius*Math.cos(mid)));
  const pivot=offset(start,up(sweep-mid),radius);
  return {pivot,point:offset(pivot,up(sweep*(1-2*q)-mid),-radius)};
}

export function movement(move,t,len,cycle,base){
  const {rig:k}=move, {depth:q}=cycle;
  const {thigh,shin,spine,upperArm:u,lowerArm:l}=len;
  const legs=thigh+shin, reach=u+l;
  const push=k==='push-up', dip=dips(k), cable=k==='cable-fly', decline=k==='decline-bench';
  let tilt=-Math.PI/2, hip=V(0,.095+shin,0);
  let fixedHands;
  if(push){
    // Pivot a straight body around the toes. Hands stay on the mat.
    const span=legs+spine;
    const top=.054+.944*reach;
    const height=top*(1-q)+(.054+.405*reach)*q;
    tilt=Math.acos((height-.193)/span);
    const ankle=V(0,.193,-span*.5);
    hip=offset(ankle,up(tilt),legs);
    fixedHands=V(0,.054,span*.5-.093);
  }else if(dip){
    const upright=k==='tricep-dip';
    tilt=rad(upright?4:17);
    const z=(upright?.024:.065)+q*(upright?.033:.072);
    fixedHands=V(0,spine+thigh+.351,0);
    hip=offset(fixedHands,up(tilt),-spine).add(V(0,reach*(.96-.39*q),z));
  }else if(cable){
    hip=V(0,.095+legs*.904,0);
    tilt=.11;
  }else if(machines(k)){
    tilt=k==='incline-press'?-.264:-.052;
  }else if(incline(k)){
    tilt=-rad(56);
  }else if(decline){
    tilt=-rad(102);
    hip.y+=.21;
  }
  const shoulder=offset(hip,up(tilt),spine);
  const press=chest(k)?handles(k,shoulder,reach,q):null;
  const sides=[-1,1].map(s=>{
    const H=hip.clone().add(V(.102*s));
    const S=shoulder.clone().add(V(.184*s));
    let K,A,W,E,handAngle=0,footAngle=0;
    if(push){
      K=offset(H,up(tilt),-thigh);
      A=offset(K,up(tilt),-shin);
      footAngle=Math.PI/2;
    }else if(dip){
      K=offset(H,up(-.09),-thigh);
      A=offset(K,up(.99),-shin);
      footAngle=footPitch(K,A,.24);
    }else if(cable){
      A=V(.179*s,.095,.16*s);
      K=joint(H,A,thigh,shin,V(.14*s,0,1));
    }else{
      K=offset(H,forward(decline?-.18:0),thigh);
      A=offset(K,up(decline?.29:0),-shin);
      footAngle=footPitch(K,A);
    }

    if(push||dip){
      W=fixedHands.clone().add(V(s*(push?.267:.254)));
      E=joint(S,W,u,l,V((push?.75:.62)*s,.19,-1));
      if(push)handAngle=Math.PI/2-Math.atan2(W.z-E.z,E.y-W.y);
    }else if(fly(k)){
      // Sweep a fixed elbow bend in the plane of the chest.
      const lying=k==='db-fly';
      const open=lying?q:1-q;
      const a=Math.asin((.184-(lying?.1:.065))/reach);
      const theta=-a+(1.33+a)*open;
      const vector=angle=>V(s*Math.sin(angle),0,0)
        .addScaledVector(forward(tilt),Math.cos(angle)).addScaledVector(up(tilt),-.156).normalize();
      E=offset(S,vector(theta+.145),u);
      W=offset(E,vector(theta-.145),l);
    }else if(press){
      W=press.point.clone().add(V(s*.303));
      E=joint(S,W,u,l,V(.98*s,-.62,-.52));
    }else{
      const smith=k==='flat-smith', close=k==='close-bench';
      const width=incline(k)?.201+.142*q:close?.203:.338;
      const dz=smith?.166:.026+q*(incline(k)?.115:decline?.228:.182);
      const top=Math.sqrt((reach*.978)**2-(width-.184)**2-dz*dz);
      const bottom=incline(k)?.135:decline?.224:.171;
      W=S.clone().add(V(s*(width-.184),top*(1-q)+bottom*q,dz));
      E=joint(S,W,u,l,V(s*(close?.28:1),-.74,.95));
    }
    return {s,H,S,E,W,K,A,handAngle,footAngle};
  });
  return {hip,shoulder,tilt,headTilt:push?tilt:undefined,sides,...cycle};
}

export function equipment(root,move,len,parts,base){
  const {p,group,box,rod,disc,strut,support,pad,link,weight,mid,both,navy,dark,metal,orange,trim}=parts;
  const {hip,shoulder,tilt}=p, {rig:k}=move;
  const updates=[];
  if(k==='push-up'){
    box(root,V(0,-.018),.94,.035,len.shin+len.thigh+len.spine+.47,0x879bd0);
  }else if(dips(k)){
    for(const {W} of p.sides){
      const start=W.clone().add(V(0,0,-.36));
      const end=W.clone().add(V(0,0,.36));
      const foot=V(W.x,.05,start.z);
      box(root,V(W.x,.046),.165,.092,.98,navy);
      strut(foot,start,.047,navy);
      strut(start,end,.028,metal);
      strut(W.clone().add(V(0,0,-.14)),W.clone().add(V(0,0,.14)),.032,orange);
    }
    strut(V(-.254,.05,-.36),V(.254,.05,-.36),.042);
  }else if(k==='cable-fly'){
    for(const [i,s] of both.entries()){
      const pulley=V(s*1.04,shoulder.y,-.35);
      const tower=pulley.clone().add(V(s*.109,0,-.092));
      const foot=V(tower.x,.04,tower.z);
      box(root,foot,.255,.08,.72,navy);
      strut(foot,tower,.048,navy);
      strut(tower,pulley);
      disc(root,pulley,.068,.052,orange);
      const cable=link(.009,dark),grip=link(.022,trim);
      updates.push(({sides})=>{
        const {W}=sides[i];
        cable(pulley,W);
        grip(W.clone().add(V(0,-.094)),W.clone().add(V(0,.094)));
      });
    }
  }else if(machines(k)){
    const seat=hip.clone().add(V(0,-.141,.088));
    pad(seat,.438,.433);
    support(seat);
    const back=offset(hip,up(tilt),len.spine*.52).addScaledVector(forward(tilt),-.146);
    pad(back,.346,len.spine+.21,tilt+Math.PI/2);
    const flyMachine=k==='pec-fly';
    const pivot=flyMachine?shoulder.clone().add(V(0,.46))
      :handles(k,shoulder,len.upperArm+len.lowerArm,0).pivot;
    const beam=V(0,pivot.y,back.z-.254);
    support(beam);
    strut(beam,pivot,.047,navy);
    strut(V(0,back.y,beam.z),back,.041);
    const width=flyMachine?.184:.445;
    strut(pivot.clone().add(V(-width)),pivot.clone().add(V(width)),.04,navy);
    for(const [i,s] of both.entries()){
      const axle=pivot.clone().add(V(s*width));
      const arm=link(.028,metal),grip=link(.025,orange);
      const plates=k==='incline-press'?group(root):null;
      if(plates)weight(plates,V(),.136);
      if(flyMachine)rod(root,offset(axle,V(0,1),-.047),offset(axle,V(0,1),.047),.069,orange);
      else disc(root,axle,.074,.084,orange);
      const upright=flyMachine?link(.026,metal):null;
      updates.push(({sides})=>{
        const {W}=sides[i];
        if(flyMachine){
          const elbow=V(W.x,pivot.y,W.z);
          arm(axle,elbow);
          upright(elbow,W);
          grip(W.clone().add(V(0,-.103)),W.clone().add(V(0,.103)));
        }else{
          const end=V(s*width,W.y,W.z);
          arm(axle,end);
          grip(end,W.clone().add(V(-.067*s)));
          if(plates)plates.position.copy(axle).lerp(end,.66);
        }
      });
    }
  }else{
    const center=offset(hip,up(tilt),len.spine*.5+.105).addScaledVector(forward(tilt),-.15);
    pad(center,.34,len.spine+.47,tilt+Math.PI/2);
    for(const z of [-.26,.28])support(offset(center,up(tilt),z));
    if(incline(k))pad(hip.clone().add(V(0,-.142,.12)),.34,.34);
    if(k==='decline-bench'){
      const {K,A}=p.sides[1];
      const brace=V(0,K.y-.115,K.z);
      const roller=offset(A,up(.29),.105).addScaledVector(forward(.29),.098);
      const ankle=V(0,roller.y,roller.z);
      strut(center,brace,.043,navy);
      strut(brace,ankle,.033,metal);
      for(const pt of [brace,ankle])strut(pt.clone().add(V(-.235)),pt.clone().add(V(.235)),.054,dark);
    }
    if(incline(k)||k==='db-fly'){
      for(const i of [0,1]){
        const db=group(root);
        rod(db,V(-.138),V(.138),.019,metal);
        for(const d of both){
          disc(db,V(.108*d),.075,.069,dark);
          disc(db,V(.144*d),.062,.014,orange);
        }
        if(k==='db-fly')db.rotation.y=Math.PI/2;
        updates.push(({sides})=>db.position.copy(sides[i].W));
      }
    }else{
      const bar=group(root);
      rod(bar,V(-.88),V(.88),.021,metal);
      for(const s of both){
        weight(bar,V(.7*s));
        if(k==='flat-smith'){
          const {W}=p.sides[0];
          const foot=V(s*.56,.048,W.z);
          const top=V(foot.x,W.y+.25,W.z);
          box(root,foot,.11,.096,1.21,navy);
          strut(foot,top,.025,metal);
          const rear=top.clone().add(V(0,0,-.51));
          strut(rear,top,.044,navy);
          strut(rear,foot.clone().add(V(0,0,-.51)),.044,navy);
          rod(bar,V(foot.x,-.054),V(foot.x,.054),.045,orange);
        }
      }
      updates.push(({sides})=>bar.position.copy(mid(sides)));
    }
  }
  return state=>updates.forEach(update=>update(state));
}
