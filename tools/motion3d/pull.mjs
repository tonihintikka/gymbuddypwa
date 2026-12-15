import {V,rad,up,forward,offset,joint} from './geometry.mjs';
import {footPitch} from './limits.mjs';

const grips={
  'pull-up':.334,'chin-up':.204,
  'wide-overhand':.416,'wide-neutral':.374,'close-neutral':.078,underhand:.204
};
const suspended=k=>k==='pull-up'||k==='chin-up';
const deadlift=k=>k==='deadlift'||k==='sumo-deadlift';
const plate=.215;

// The bar stays in front of the shin. End the descent at floor contact.
// If the model has short arms and long legs, show the plates on blocks.
function lift(len,sumo,q){
  const {thigh,shin,spine,upperArm,lowerArm}=len;
  const half=sumo?.195:.287;
  const reach=upperArm+lowerArm;
  function position(f){
    const tilt=rad(3+(sumo?54:69)*f);
    const ankle=V(sumo?.327:.153,.095,0);
    const kneeX=sumo?.294+.029*f:.166;
    const knee=offset(ankle,up(rad(3+8*f)),Math.sqrt(shin**2-(kneeX-ankle.x)**2));
    knee.x=kneeX;
    const hip=offset(knee,up(-rad(8+(sumo?76:62)*f)),Math.sqrt(thigh**2-(kneeX-.102)**2));
    hip.x=0;
    const shoulder=offset(hip,up(tilt),spine);
    const z=.128+.057*f;
    const dy=Math.sqrt(reach**2-(half-.184)**2-(shoulder.z-z)**2);
    return {hip,knee,ankle,tilt,shoulder,grip:V(0,shoulder.y-dy,z),half};
  }
  let bottom=1;
  if(position(1).grip.y<plate){
    let a=0,b=1;
    for(let i=0;i<17;i++){
      const m=(a+b)/2;
      if(position(m).grip.y<plate)b=m;
      else a=m;
    }
    bottom=a;
  }
  return position(bottom*(1-q));
}

export function movement(move,t,len,cycle,base){
  const {rig:k}=move,{depth:q}=cycle;
  if(k==='face-pull')return base(move,t,len,cycle);
  const {thigh,shin,spine,upperArm:u,lowerArm:l}=len;
  const reach=u+l,legs=thigh+shin;
  const sumo=k==='sumo-deadlift', db=k==='dumbbell-row',seat=k==='seated-cable-row';
  const hanging=suspended(k),wideT=k==='wide-t-row',fly=k==='rear-delt-fly';
  let hip,knee,ankle,shoulder,tilt,grip,pivot,half=grips[k],headTilt;
  if(deadlift(k)){
    ({hip,knee,ankle,shoulder,tilt,grip,half}=lift(len,sumo,q));
  }else if(half){
    const top=Math.sqrt((.986*reach)**2-(half-.184)**2-.055**2);
    const bottom=hanging?.015:-.035;
    const h=top+(bottom-top)*q;
    const dz=.055+.19*(1-(1-q)**3);
    tilt=hanging?-.055:-.104;
    if(hanging){
      grip=V(0,legs+.25+spine+top,.1);
      shoulder=grip.clone().sub(V(0,h,dz));
      hip=offset(shoulder,up(tilt),-spine);
    }else{
      hip=V(0,.095+shin,0);
      shoulder=offset(hip,up(tilt),spine);
      grip=shoulder.clone().add(V(0,h,dz));
    }
  }else if(db){
    hip=V(0,.095+legs*.895,0);
    tilt=Math.acos(Math.min(.27,(reach*.975-thigh-.021)/spine));
    shoulder=offset(hip,up(tilt),spine);
    headTilt=tilt-.28;
  }else if(seat||fly){
    hip=V(0,fly?.095+shin:.21+thigh*Math.sin(.049)+shin*Math.sin(.68),0);
    tilt=fly?.064:-.05;
    shoulder=offset(hip,up(tilt),spine);
    if(seat){
      half=.088;
      const dy=-.05-.257*q;
      const dz=Math.sqrt((.978*reach)**2-(half-.184)**2-.05**2)*(1-q)+.208*q;
      grip=shoulder.clone().add(V(0,dy,dz));
    }
  }else{
    const p=base({...move,rig:'t-row'},t,len,cycle);
    ({hip,shoulder,tilt}=p);
    half=wideT?.373:.31;
    const dx=half-.184;
    const dz=k==='smith-row'?.027:.097;
    const dy=Math.sqrt((reach*.978)**2-dx**2-dz**2);
    const low=shoulder.clone().add(V(0,-dy,dz));
    if(wideT){
      pivot=p.pivot;
      const radius=low.distanceTo(pivot);
      const a=Math.atan2(low.y-pivot.y,low.z-pivot.z)+q*reach*.475/radius;
      grip=offset(pivot,forward(-a),radius);
    }else{
      grip=low.lerp(shoulder.clone().add(V(0,-.398*reach,k==='smith-row'?dz:-.129*reach)),q);
    }
  }

  const sides=[-1,1].map(s=>{
    const H=hip.clone().add(V(.102*s));
    const S=shoulder.clone().add(V(.184*s));
    let A,K,W,E,footAngle=0;
    if(deadlift(k)){
      K=knee.clone();K.x*=s;
      A=ankle.clone();A.x*=s;
    }else if(hanging){
      K=offset(H,up(-.12),-thigh);
      A=offset(K,up(.42),-shin);
      footAngle=footPitch(K,A,.31);
    }else if(db&&s===1){
      K=offset(H,up(0),-thigh);
      A=offset(K,forward(.253),-shin);
      footAngle=footPitch(K,A,.627);
    }else if(seat){
      K=offset(H,forward(.049),thigh);
      A=offset(K,forward(.68),shin);
      footAngle=footPitch(K,A);
    }else{
      A=V(s*(db?.326:.153),.095,fly||grips[k]?thigh:db?-.126:0);
      K=joint(H,A,thigh,shin,V(s*.23,.24,1));
    }

    if(fly){
      const theta=.081+q*1.58;
      E=offset(S,V(s*Math.sin(theta),-.13,Math.cos(theta)).normalize(),u);
      W=offset(E,V(s*Math.sin(theta-.224),.08,Math.cos(theta-.224)).normalize(),l);
    }else if(db){
      const rest=s===1;
      const height=rest?S.y-K.y+.021:reach*(.981-.562*q);
      const dz=rest?Math.sqrt(Math.max(0,(reach*.976)**2-height**2)):-q*reach*.378;
      W=S.clone().add(V(rest?0:-.075,-height,dz));
      E=joint(S,W,u,l,V(.32*s,.05,-1));
    }else{
      W=grip.clone().add(V(half*s));
      if(deadlift(k))E=S.clone().lerp(W,u/reach);
      else if(grips[k]){
        const narrow=half<.25;
        E=joint(S,W,u,l,V(s*(narrow?.31:1),-1,narrow?-.16:.18));
      }else{
        E=joint(S,W,u,l,V(s*(wideT?.78:.49),seat?-.41:.24,-1));
      }
    }
    return {s,H,S,K,A,E,W,footAngle,handAngle:0};
  });
  return {hip,shoulder,tilt,headTilt,grip,pivot,sides,...cycle};
}

export function equipment(root,move,len,parts,base){
  const k=move.rig;
  if(k==='face-pull')return base(root,move,len,parts);
  const {p,box,group,disc,rod,strut,support,pad,link,weight,both,dark,navy,metal,trim,orange}=parts;
  const {hip,shoulder,grip}=p;
  if(suspended(k)){
    for(const s of both){
      const foot=V(s*.626,.04,grip.z+.384);
      box(root,foot.clone().add(V(0,0,-.312)),.108,.08,1.15,navy);
      const corner=V(foot.x,grip.y,foot.z);
      strut(foot,corner,.037,trim);
      strut(corner,V(foot.x,grip.y,grip.z),.037,trim);
      disc(root,V(foot.x,grip.y,grip.z),.049,.088,orange);
    }
    strut(grip.clone().add(V(-.632)),grip.clone().add(V(.632)),.02,metal);
    for(const {W} of p.sides)disc(root,W,.024,.158,dark);
    return;
  }
  if(k==='dumbbell-row'){
    const {W,K}=p.sides[1];
    const length=W.z-K.z+len.shin+.36;
    const center=V(.158,K.y-.114,W.z+.14-length/2);
    pad(center,.346,length);
    for(const s of both)support(center.clone().add(V(0,0,s*(length/2-.155))));
    const db=group(root);
    db.rotation.y=Math.PI/2;
    rod(db,V(-.14),V(.14),.02,metal);
    for(const s of both){
      disc(db,V(.116*s),.091,.081,dark);
      disc(db,V(.152*s),.06,.023,orange);
    }
    return pose=>db.position.copy(pose.sides[0].W);
  }
  if(k==='wide-t-row'){
    const arm=link(.026,metal);
    const cross=group(root);
    support(p.pivot);
    rod(cross,V(-.49),V(.49),.022,trim);
    const plates=group(root);
    const axle=group(plates);
    axle.rotation.y=Math.PI/2;
    weight(axle,V(),.136);
    return ({pivot,grip})=>{
      const dir=grip.clone().sub(pivot).normalize();
      const tip=offset(grip,dir,.213);
      arm(pivot,tip);
      cross.position.copy(grip);
      plates.position.copy(tip);
      plates.rotation.x=-Math.asin(dir.y);
    };
  }
  if(deadlift(k)||k==='barbell-row'||k==='smith-row'){
    const bar=group(root);
    rod(bar,V(-.873),V(.873),.018,metal);
    for(const s of both){
      const x=s*.698;
      weight(bar,V(x),deadlift(k)?plate:.145);
      if(deadlift(k)){
        const height=grip.y-plate;
        if(height>.001)box(root,V(x,height/2,grip.z),.24,height,.491,trim);
      }
      if(k==='smith-row'){
        const foot=V(.546*s,.043,grip.z);
        const top=V(foot.x,shoulder.y+.475,foot.z);
        box(root,foot,.14,.086,.981,navy);
        strut(foot,top,.025,metal);
        const post=foot.clone().add(V(0,0,.373));
        strut(post,V(post.x,top.y,post.z),.051,trim);
        strut(top,V(post.x,top.y,post.z),.046,navy);
        rod(bar,V(foot.x,-.075),V(foot.x,.075),.045,orange);
      }
    }
    return pose=>bar.position.copy(pose.grip);
  }

  const seat=hip.clone().add(V(0,-.139,.063));
  pad(seat,.438,.433);
  support(seat);
  if(k==='rear-delt-fly'){
    const mount=offset(shoulder,up(p.tilt),-.193).addScaledVector(forward(p.tilt),.142);
    pad(mount,.265,.322,p.tilt-Math.PI/2);
    const y=shoulder.y+.472;
    const column=V(0,y,.854);
    const top=V(0,y,shoulder.z);
    box(root,V(0,y/2,column.z),.353,y,.216,navy);
    strut(column,top,.052);
    strut(top.clone().add(V(-.213)),top.clone().add(V(.213)),.046);
    strut(mount,V(0,mount.y,.854),.041);
    const levers=p.sides.map(({S})=>{
      const axle=V(S.x,y,S.z);
      disc(root,axle,.074,.054,orange);
      const arm=link(.027,metal),drop=link(.026,metal),handle=link(.022,dark);
      return W=>{
        const corner=V(W.x,y,W.z),high=W.clone().add(V(0,.098));
        arm(axle,corner);drop(corner,high);handle(high,W.clone().add(V(0,-.099)));
      };
    });
    return ({sides})=>sides.forEach(({W},i)=>levers[i](W));
  }

  const low=k==='seated-cable-row';
  const neutral=low||k==='wide-neutral'||k==='close-neutral';
  const z=low?p.sides[0].A.z+.46:len.thigh+.421;
  const y=low?1.39:grip.y+.324;
  const pulley=low?V(0,hip.y+.131,z-.123):V(0,y,.249);
  const tower=V(0,0,z);
  box(root,V(0,.044,z),.436,.088,.32,navy);
  box(root,V(0,.036,z/2),.097,.072,z,trim);
  for(const s of both)strut(V(.132*s,.037,z),V(.132*s,y,z),.024,metal);
  box(root,V(0,y,z),.392,.08,.157,trim);
  strut(V(0,pulley.y,z),pulley,.031);
  disc(root,pulley,.068,.081,dark);
  if(low){
    const {A,footAngle}=p.sides[1];
    const center=offset(A,up(footAngle),-.136);
    center.x=0;
    pad(center,.46,.39,footAngle);
    support(center);
  }else{
    const clamp=hip.y+.14;
    strut(V(-.274,clamp,.254),V(.274,clamp,.254),.057,dark);
    strut(V(.277,seat.y,.254),V(.277,clamp,.254),.026);
  }
  const stack=group(root,tower);
  for(let i=0;i<7;i++)box(stack,V(0,.143+.045*i,0),.322,.037,.173,i===6?orange:trim);
  const handle=group(root);
  const hook=low?V(0,0,.116):V(0,.119,0);
  for(const {W} of p.sides){
    const x=W.x;
    if(neutral){
      const joint=low?V(x,0,.093):V(x,.073,0);
      rod(handle,hook,joint,.016,metal);
      if(low)rod(handle,joint,V(x,0,-.087),.019,dark);
      else{
        rod(handle,joint,V(x),.019,metal);
        rod(handle,V(x,0,-.092),V(x,0,.092),.019,dark);
      }
    }else{
      rod(handle,V(),V(x*1.25),.018,metal);
      disc(handle,V(x),.022,.151,dark);
    }
  }
  if(!neutral)rod(handle,V(),hook,.018,metal);
  const cable=link(.009,dark);
  const start=pulley.distanceTo(grip.clone().add(hook));
  return ({grip})=>{
    const end=grip.clone().add(hook);
    cable(end,pulley);
    stack.position.y=pulley.distanceTo(end)-start;
    handle.position.copy(grip);
  };
}
