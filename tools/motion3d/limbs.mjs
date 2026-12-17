import {V,offset,up,forward,joint,rad} from './geometry.mjs';
import {footPitch} from './limits.mjs';

const lying=k=>k==='skull-crusher'||k==='dumbbell-skull-crusher';
const seated=k=>['leg-extension','preacher-curl','smith-shoulder-press','machine-lateral-raise'].includes(k);
const preacherAngle=rad(46);
const smithOffset=.225;

// Rotate in the sagittal plane, reserving the lateral component of the bone.
function bend(origin,length,angle,dx=0){
  return offset(origin,up(-angle),-Math.sqrt(length*length-dx*dx)).add(V(dx));
}

export function movement(move,t,len,cycle,base){
  const k=move.rig, q=cycle.depth, u=len.upperArm, l=len.lowerArm;
  const rig=lying(k)?'barbell-bench':seated(k)?'seated-press':'curl';
  const p=base({...move,rig},t,len,cycle);
  if(k==='leg-extension'){
    // Allow room for the heel as the foot turns away from the floor.
    for(const point of [p.hip,p.shoulder,...p.sides.flatMap(a=>[a.H,a.S])])point.y+=.018;
  }
  for(const a of p.sides){
    const {S,H,s}=a;
    if(k==='leg-extension'){
      a.K=offset(H,forward(0),len.thigh);
      a.A=offset(a.K,forward(rad(79-76*q)),len.shin);
      a.footAngle=footPitch(a.K,a.A);
      a.W=offset(S,up(p.tilt),-.84*(u+l)).addScaledVector(forward(p.tilt),.1).add(V(s*.075));
      a.E=joint(S,a.W,u,l,V(s*.4,.04,-1));
    }else if(k==='front-raise'){
      const angle=rad(17+68*q);
      a.E=bend(S,u,angle,s*.028);
      a.W=bend(a.E,l,angle+rad(10),s*.018);
    }else if(k==='machine-lateral-raise'){
      // The lever pivot sits just in front of the shoulder. The handle stays
      // on that arc, with a slight elbow bend when the arms can reach it.
      const dz=.055, hang=.24, raised=1.48;
      const angle=hang+(raised-hang)*q;
      const clearance=Math.max(.22, S.y-(H.y+.02));
      const wanted=Math.min((u+l)*.94, clearance/Math.cos(hang));
      const lever=Math.sqrt(Math.max(.05, wanted*wanted-dz*dz));
      const pivot=S.clone().add(V(0,0,dz));
      a.W=pivot.clone().add(V(s*Math.sin(angle)*lever,-Math.cos(angle)*lever,0));
      a.E=joint(S,a.W,u,l,V(s*.15,-.2,1));
    }else if(k==='cable-lateral-raise'){
      if(s===1){
        const angle=rad(6+83*q);
        a.E=offset(S,V(Math.sin(angle),-Math.cos(angle),.26).normalize(),u);
        a.W=offset(a.E,V(Math.sin(angle-.15),-Math.cos(angle-.15),.53).normalize(),l);
      }else{
        a.E=bend(S,u,.02,-.085);
        a.W=bend(a.E,l,.10);
      }
    }else if(k==='smith-shoulder-press'){
      const dx=.128;
      const top=Math.sqrt(((u+l)*.98)**2-dx**2-smithOffset**2);
      a.W=S.clone().add(V(s*dx,.075+(top-.075)*q,smithOffset));
      a.E=joint(S,a.W,u,l,V(s*.75,-1,.27));
    }else if(lying(k)){
      const db=k==='dumbbell-skull-crusher';
      a.E=offset(S,up(-.06),u);
      a.W=offset(a.E,up(-.19-(db?1.66:1.41)*q),l);
    }else if(k==='overhead-tricep-extension'){
      // Both hands share the same horizontal handle.
      a.E=offset(S,up(-.09),Math.sqrt(u*u-.039**2)).add(V(-s*.039));
      a.W=offset(a.E,up(-.38-1.72*q),Math.sqrt(l*l-.091**2)).add(V(-s*.091));
    }else if(k==='rope-tricep-pushdown'){
      a.E=bend(S,u,.15,s*.047);
      a.W=bend(a.E,l,1.91-1.72*q,s*(-.118+.137*q));
    }else{
      const preacher=k==='preacher-curl',hammer=k==='hammer-curl';
      const angle=preacher?preacherAngle:hammer?.06:.19;
      a.E=bend(S,u,angle,preacher?0:s*(hammer?.077:.045));
      const b=preacher?angle+.21+1.94*q:hammer?.17+2.27*q:.49+1.99*q;
      a.W=bend(a.E,l,b);
    }
  }
  return p;
}

function cables(root,k,{p,group,box,disc,strut,mid,link,dark,metal,navy,trim,orange}){
  const side=k==='cable-lateral-raise', rope=k==='rope-tricep-pushdown';
  const x=side?-1:0,z=side?.32:1.03,top=p.shoulder.y+.435;
  const spool=V(side?x+.16:x,rope?top:.18,side?z:z-.146);
  box(root,V(x,.05,z),.44,.10,.41,navy);
  for(const s of [-1,1])strut(V(x+.137*s,.09,z),V(x+.137*s,top,z),.021,metal);
  box(root,V(x,top,z),.37,.084,.14,navy);
  strut(V(x,spool.y,z),spool,.026);
  const wheel=disc(root,spool,.061,.049,dark);
  if(side)wheel.rotation.y=Math.PI/2;
  const stack=group(root,V(x,0,z));
  for(let i=0;i<7;i++)box(stack,V(0,.15+i*.045),.334,.04,.173,i===6?orange:trim);
  const wire=link(.009,dark);
  const strands=rope?[link(.015,navy),link(.015,navy)]:[];
  const handle=group(root);
  if(!rope){
    const w=side?.075:.30;
    for(const s of [-1,1])disc(handle,V(s*w),.032,.03,orange);
    disc(handle,V(),.019,2*w,dark);
    if(side)handle.rotation.y=Math.PI/2;
  }
  function contact(sides){
    if(side)return sides[1].W;
    const c=mid(sides);
    if(rope)c.add(V(0,Math.sqrt(.32**2-sides[1].W.x**2-.10**2),.10));
    return c;
  }
  const initial=spool.distanceTo(contact(p.sides));
  return ({sides})=>{
    const point=contact(sides);
    wire(spool,point);
    stack.position.y=spool.distanceTo(point)-initial;
    handle.position.copy(point);
    strands.forEach((draw,i)=>draw(point,sides[i].W));
  };
}

export function equipment(root,move,len,parts){
  const k=move.rig;
  const {p,box,disc,rod,group,pad,support,strut,link,weight,mid,orange,trim,navy,metal,dark,both}=parts;
  const {hip,tilt}=p;
  if(seated(k)){
    const seat=hip.clone().add(V(0,-.14,.074));
    support(seat);
    pad(seat,.46,.38);
    if(k==='machine-lateral-raise'){
      const chest=offset(p.shoulder,forward(tilt),.16).add(V(0,-.06,0));
      const board=box(root,chest,.36,.46,.07,dark,.02);
      board.rotation.x=-.22;
      support(chest.clone().add(V(0,-.22,.08)));
      const pivots=p.sides.map(({S})=>S.clone().add(V(0,0,.055)));
      for(const pivot of pivots){
        disc(root,pivot,.07,.04,orange);
        strut(pivot.clone().add(V(0,-.55,.12)),pivot,.03,navy);
      }
      const levers=both.map(()=>link(.026,metal));
      const handles=both.map(()=>{
        const grip=group(root);
        rod(grip,V(0,-.02,-.07),V(0,.03,.07),.016,orange);
        return grip;
      });
      const stackBase=chest.clone().add(V(.42,-chest.y+.08,.05));
      box(root,stackBase,.28,.1,.32,navy);
      const stack=group(root,stackBase);
      for(let i=0;i<6;i++)box(stack,V(0,.12+i*.042),.24,.036,.22,i===5?orange:trim);
      const pulley=V(0,p.shoulder.y+.16,chest.z+.02);
      disc(root,pulley,.05,.04,dark);
      const wires=both.map(()=>link(.008,dark));
      return ({sides,depth})=>{
        sides.forEach(({S,W},i)=>{
          const pivot=S.clone().add(V(0,0,.055));
          levers[i](pivot,W);
          handles[i].position.copy(W);
          wires[i](pulley,W.clone().lerp(pivot,.35));
        });
        stack.position.y=depth*.16;
      };
    }else if(k==='preacher-curl'){
      const center=bend(p.shoulder,len.upperArm*.65,preacherAngle);
      const slope=Math.PI/2-preacherAngle;
      const rest=offset(center,up(slope),-.106);
      pad(rest,.57,len.upperArm*.99,slope);
      support(rest);
    }else{
      const back=offset(hip,up(tilt),len.spine*.49).addScaledVector(forward(tilt),-.146);
      pad(back,.346,len.spine+.27,tilt+Math.PI/2);
      support(back);
    }
  }
  if(k==='leg-extension'){
    for(const {W} of p.sides){
      strut(V(W.x,hip.y-.14,W.z),W,.024);
      strut(W.clone().add(V(0,0,-.084)),W.clone().add(V(0,0,.084)),.022,orange);
    }
    const {K}=p.sides[1], axle=V(.336,K.y,K.z);
    support(axle);
    disc(root,axle,.074,.058,orange);
    const arm=link(.029,metal),roller=link(.054,dark);
    return ({sides})=>{
      const {K,A,footAngle}=sides[1];
      const center=K.clone().lerp(A,.79).addScaledVector(forward(footAngle),.094);
      const end=V(axle.x,center.y,center.z);
      arm(axle,end);
      roller(V(-.235,end.y,end.z),end);
    };
  }
  if(lying(k)){
    const c=hip.clone().add(V(0,-.148,-len.spine*.5-.101));
    pad(c,.35,len.spine+.59);
    for(const z of [-.32,.32])support(c.clone().add(V(0,0,z)));
  }
  if(['cable-lateral-raise','rope-tricep-pushdown','cable-curl'].includes(k))return cables(root,k,parts);

  if(['front-raise','hammer-curl','dumbbell-skull-crusher','overhead-tricep-extension'].includes(k)){
    const single=k==='overhead-tricep-extension';
    const weights=(single?[0]:both).map(()=>{
      const db=group(root);
      disc(db,V(),.019,.256,metal);
      for(const s of both){
        disc(db,V(s*.108),.074,.061,dark);
        disc(db,V(s*.143),.061,.012,orange);
      }
      return db;
    });
    return ({sides})=>weights.forEach((db,i)=>{
      const {E,W}=sides[i];
      if(single){
        db.position.copy(mid(sides));
      }else{
        db.position.copy(W);
        if(k!=='front-raise'){
          const across=V(0,W.z-E.z,E.y-W.y).normalize();
          db.quaternion.setFromUnitVectors(V(1),across);
        }
      }
    });
  }
  const smith=k==='smith-shoulder-press';
  const bar=group(root);
  disc(bar,V(),.019,smith?1.72:1.16,metal);
  for(const s of both){
    weight(bar,V((smith?.71:.47)*s),smith?.145:.11);
    if(smith){
      const x=.56*s, z=p.sides[1].W.z, top=p.shoulder.y+len.upperArm+len.lowerArm+.11;
      box(root,V(x,.047,z-.12),.11,.094,1.04,navy);
      strut(V(x,.049,z),V(x,top,z),.023,metal);
      strut(V(x,.049,z-.49),V(x,top,z-.49),.046,trim);
      box(root,V(x,top,z-.245),.107,.097,.58,trim);
      box(bar,V(x),.086,.129,.076,dark);
    }
  }
  return ({sides})=>bar.position.copy(mid(sides));
}
