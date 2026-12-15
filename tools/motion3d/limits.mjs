// Visual bounds for this rig, in degrees. They are authoring rules, not a
// measurement of the viewer's mobility. Y is up, Z points in front of the figure.
import { Matrix4, Quaternion, Vector3 } from 'three';

const degrees=180/Math.PI;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pitch=v=>Math.atan2(v.z,-v.y);
const delta=(a,b)=>a.clone().sub(b);

// The local shoe points along +Z. At rest it is perpendicular to the shin.
// Keep the signed angle. An unsigned angle also accepts a shoe pointing backwards.
export function footPitch(knee,ankle,relative=0){
  return Math.atan2(knee.z-ankle.z,knee.y-ankle.y)+relative;
}

export const bounds={
  hip:[-25,145],
  legSide:[-40,40],
  knee:[-1,150],
  ankle:[-42,50],
  elbow:[0,150],
  wrist:[-65,65],
  palm:[-65,91],
  shoulderBack:[-90,60],
  neck:[-50,50],
};

function range(value,limits,label,fail){
  const [min,max]=limits;
  if(!Number.isFinite(value)||value<min-1e-5||value>max+1e-5){
    // Keep a small overrun visible even if it rounds to the printed limit.
    const shown=value.toFixed(1);
    const angle=Number(shown)===min||Number(shown)===max?value.toFixed(5):shown;
    fail(label+' '+angle+'° ('+min+'…'+max+'°)');
  }
}

// Rod radius of the hip-thrust bar. The same value is passed to the mesh.
export const thrustBarRadius=0.021;
const thrustGripX=0.3;
// These copies are the pelvis oval, the shirt lathe and the thigh tube in
// model.mjs. The mesh test fails if they drift apart.
const pelvis={along:0.01, ry:0.126, rz:0.119};
const shirtScaleZ=0.68;
const shirtProfile=[[-.5,0],[-.47,.137],[-.35,.143],[-.12,.134],[.22,.177],[.36,.196],[.45,.176],[.5,.075],[.51,0]];
const thighProfile=[[-.53,0],[-.50,.061],[-.25,.071],[.1,.089],[.34,.096],[.48,.093],[.56,0]];
const kneeRadius=0.07;

function splineRadius(profile,y){
  // Catmull-Rom through the lathe samples, matching SplineCurve closely
  // enough that the bar stays outside the real mesh.
  const n=profile.length;
  let i=0;
  while(i<n-1 && profile[i+1][0]<y)i++;
  const i0=Math.max(0,i-1), i1=Math.min(n-1,i), i2=Math.min(n-1,i+1), i3=Math.min(n-1,i+2);
  const span=profile[i2][0]-profile[i1][0] || 1;
  const t=Math.min(1,Math.max(0,(y-profile[i1][0])/span));
  const p=k=>profile[k][1];
  const t2=t*t, t3=t2*t;
  return 0.5*((2*p(i1))+(-p(i0)+p(i2))*t+(2*p(i0)-5*p(i1)+4*p(i2)-p(i3))*t2+(-p(i0)+3*p(i1)-3*p(i2)+p(i3))*t3);
}

// Smallest anterior offset that keeps a bar of thrustBarRadius outside the
// pelvis, shirt and thighs. along is toward the head from the hip joint.
export function thrustBarOffset(hip,tilt,spine,H,K){
  const faceY=-Math.sin(tilt), faceZ=Math.cos(tilt);
  const axisY=Math.cos(tilt), axisZ=Math.sin(tilt);
  const rel=(p)=>({t:(p.y-hip.y)*axisY+(p.z-hip.z)*axisZ, a:(p.y-hip.y)*faceY+(p.z-hip.z)*faceZ});
  const pts=[];
  for(let i=0;i<=48;i++){
    const th=-Math.PI/2+Math.PI*i/48;
    pts.push({t:pelvis.along+pelvis.ry*Math.sin(th), a:pelvis.rz*Math.cos(th), R:0});
  }
  const scaleY=spine+0.068, posY=spine*0.53;
  for(let s=-0.04;s<=0.28;s+=0.01){
    pts.push({t:s, a:splineRadius(shirtProfile,(s-posY)/scaleY)*shirtScaleZ, R:0});
  }
  const bones=[[H,K]];
  const H2=H.clone(), K2=K.clone();
  H2.x*=-1; K2.x*=-1;
  bones.push([H2,K2]);
  for(const [h,k] of bones){
    const dir=k.clone().sub(h);
    for(let f=0;f<=1.001;f+=0.04){
      const c=h.clone().addScaledVector(dir,f);
      const q=rel(c);
      pts.push({t:q.t, a:q.a, R:splineRadius(thighProfile,0.5-f)});
    }
    const q=rel(k);
    pts.push({t:q.t, a:q.a, R:kneeRadius});
  }
  let best=null;
  for(let along=-0.02;along<=0.14;along+=0.005){
    let need=0.08;
    for(const s of pts){
      const dt=s.t-along, reach=s.R+thrustBarRadius;
      if(Math.abs(dt)>=reach)continue;
      need=Math.max(need, s.a+Math.sqrt(Math.max(0,reach*reach-dt*dt)));
    }
    const score=need+Math.abs(along-0.01)*0.55;
    if(!best||score<best.score)best={along,ant:need};
  }
  const center=hip.clone();
  center.y+=axisY*best.along+faceY*best.ant;
  center.z+=axisZ*best.along+faceZ*best.ant;
  return {...best,center};
}

// Gap between the bar surface and the modelled hip surface. Negative means
// the rod penetrates. Zero means the rod is touching.
export function thrustBarGap(hip,tilt,spine,H,K,along,ant){
  const faceY=-Math.sin(tilt), faceZ=Math.cos(tilt);
  const axisY=Math.cos(tilt), axisZ=Math.sin(tilt);
  const rel=p=>({t:(p.y-hip.y)*axisY+(p.z-hip.z)*axisZ, a:(p.y-hip.y)*faceY+(p.z-hip.z)*faceZ});
  let gap=1e9;
  const consider=(t,a,R)=>{
    gap=Math.min(gap, Math.hypot(a-ant,t-along)-(R+thrustBarRadius));
  };
  for(let i=0;i<=48;i++){
    const th=-Math.PI/2+Math.PI*i/48;
    consider(pelvis.along+pelvis.ry*Math.sin(th), pelvis.rz*Math.cos(th), 0);
  }
  const scaleY=spine+0.068, posY=spine*0.53;
  for(let s=-0.04;s<=0.28;s+=0.01)consider(s, splineRadius(shirtProfile,(s-posY)/scaleY)*shirtScaleZ, 0);
  const mirror=p=>{const q=p.clone();q.x*=-1;return q;};
  for(const [h,k] of [[H,K],[mirror(H),mirror(K)]]){
    const dir=k.clone().sub(h);
    for(let f=0;f<=1.001;f+=0.04){
      const q=rel(h.clone().addScaledVector(dir,f));
      consider(q.t, q.a, splineRadius(thighProfile,0.5-f));
    }
    const q=rel(k);
    consider(q.t, q.a, kneeRadius);
  }
  return gap;
}

export function thrustGrip(hip,tilt,shoulder,upper,lower,side,spine,H,K){
  const bar=thrustBarOffset(hip,tilt,spine,H,K).center;
  const grip=bar.clone();
  grip.x=thrustGripX*side;
  const reach=(upper+lower)*0.992;
  const minReach=Math.abs(upper-lower)+0.015;
  const dy=grip.y-shoulder.y, dz=grip.z-shoulder.z, yz2=dy*dy+dz*dz;
  const dist=Math.hypot(grip.x-shoulder.x, dy, dz);
  if(dist<=reach && dist>=minReach)return grip;
  if(yz2>reach*reach){
    return shoulder.clone().addScaledVector(grip.clone().sub(shoulder).normalize(), reach);
  }
  const span=Math.sqrt(Math.max(0,reach*reach-yz2));
  let x=Math.min(shoulder.x+span, Math.max(shoulder.x-span, grip.x));
  const minSpan=Math.sqrt(Math.max(0,minReach*minReach-yz2));
  if(Math.abs(x-shoulder.x)<minSpan)x=shoulder.x+Math.sign(side||grip.x-shoulder.x)*minSpan;
  grip.x=x;
  return grip;
}

// Palm faces the bar. The forearm's shortest rotation rolls the thumb off the grip.
export function thrustPalm(elbow,wrist){
  const y=elbow.clone().sub(wrist);
  if(y.lengthSq()<1e-8)y.set(0,1,0); else y.normalize();
  const x=new Vector3().crossVectors(new Vector3(0,1,0),y);
  if(x.lengthSq()<1e-8)x.set(1,0,0); else x.normalize();
  const z=new Vector3().crossVectors(x,y).normalize();
  if(z.y<0){x.negate();z.negate();}
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
}

export function headPitch(move,p){
  if(p.headTilt!=null)return p.headTilt;
  if(move.rig==='quadruped'||move.rig==='extension'||p.tilt<-.65)return p.tilt;
  return p.tilt*.45;
}

export function checkPose(move,p,lengths){
  const error=message=>{throw Error(message)};
  const spine=delta(p.shoulder,p.hip);
  if(!Number.isFinite(spine.length()) || Math.abs(spine.length()-lengths.spine)>1e-6 ||
     Math.abs(wrap(Math.atan2(spine.z,spine.y)-p.tilt))>1e-6)error('vartalon asento');
  range((headPitch(move,p)-p.tilt)*degrees,bounds.neck,'niska',error);
  if(p.sides.length!==2)error('raajapari puuttuu');
  for(const [index,l] of p.sides.entries()){
    const fail=reason=>error((index===0?'oikea':'vasen')+' / '+reason);
    if(l.s!==(index===0?-1:1))fail('puoli vaihtunut');
    const {S,E,W,H,K,A,footAngle,handAngle}=l;
    const thigh=delta(K,H),shin=delta(A,K),arm=delta(E,S),forearm=delta(W,E);
    for(const [v,key] of [[thigh,'thigh'],[shin,'shin'],[arm,'upperArm'],[forearm,'lowerArm']]){
      if(!Number.isFinite(v.length())||Math.abs(v.length()-lengths[key])>1e-6)fail('virheellinen pituus ('+key+')');
    }
    // These rigs keep the legs near the sagittal plane. A leg pointing
    // sideways would give an ambiguous pitch even with a valid bone length.
    for(const v of [thigh,shin]){
      range(Math.atan2(v.x,Math.hypot(v.y,v.z))*degrees,bounds.legSide,'jalka sivulle',fail);
    }
    const hip=wrap(pitch(thigh)+p.tilt);
    range(hip*degrees,bounds.hip,'lonkka',fail);
    // Signed side projection catches knee reversal. The full 3D angle also
    // sees folds out of that plane.
    range(wrap(pitch(thigh)-pitch(shin))*degrees,bounds.knee,'polvi',fail);
    range(thigh.angleTo(shin)*degrees,bounds.knee,'polvi',fail);
    range(wrap(footAngle-footPitch(K,A))*degrees,bounds.ankle,'nilkka',fail);
    range(arm.angleTo(forearm)*degrees,bounds.elbow,'kyynärpää',fail);
    // A signed check is only meaningful for rigs with a known elbow plane.
    if(move.rig==='curl'||move.rig==='pushdown'){
      range(wrap(pitch(forearm)-pitch(arm))*degrees,bounds.elbow,'kyynärpää',fail);
    }
    if(move.rig==='thrust'){
      const bar=thrustBarOffset(p.hip,p.tilt,lengths.spine,l.H,l.K);
      if(thrustBarGap(p.hip,p.tilt,lengths.spine,l.H,l.K,bar.along,bar.ant)<-1e-4)fail('tanko');
      const grip=thrustGrip(p.hip,p.tilt,S,lengths.upperArm,lengths.lowerArm,l.s,lengths.spine,l.H,l.K);
      if(W.distanceTo(grip)>1e-4)fail('tanko');
      // The small bend points out and down. A pole above the chest folds it upward.
      if((E.x-S.x)*l.s<0.015)fail('kyynärpää taakse');
      const chord=delta(W,S);
      const off=arm.clone().addScaledVector(chord,-arm.dot(chord)/Math.max(chord.lengthSq(),1e-8));
      const rise=off.length()<1e-4?0:Math.asin(Math.max(-1,Math.min(1,off.y/off.length())))*degrees;
      range(rise,[-80,40],'kyynärpää taakse',fail);
    }
    const wristLimits=['quadruped','push-up','mountain-climbers'].includes(move.rig)?bounds.palm:bounds.wrist;
    range(handAngle*degrees,wristLimits,'ranne',fail);
    if(move.rig==='thrust'){
      const palm=thrustPalm(E,W).multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),-handAngle));
      const thumb=new Vector3(-l.s,0,0).applyQuaternion(palm);
      range(Math.asin(Math.max(-1,Math.min(1,thumb.y)))*degrees,bounds.wrist,'ranne',fail);
    }
    // Use the torso's forward axis, even when the figure lies on a bench.
    const behind=(arm.y*Math.sin(p.tilt)-arm.z*Math.cos(p.tilt))/arm.length();
    range(Math.asin(Math.max(-1,Math.min(1,behind)))*degrees,bounds.shoulderBack,'olkapää taakse',fail);
  }
}
