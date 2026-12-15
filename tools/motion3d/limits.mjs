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

// Overhand grip on the bar in the hip crease. The bar travels with the pelvis.
// Short arms on a long torso cannot reach the crease, so the grip slides
// toward the shoulder along the same line and the hand stays on the bar.
const thrustPad=0.09, thrustGripX=0.3;
export function thrustGrip(hip,tilt,shoulder,upper,lower,side){
  const crease=hip.clone();
  crease.y+=-Math.sin(tilt)*thrustPad;
  crease.z+=Math.cos(tilt)*thrustPad;
  const gripX=thrustGripX*side;
  const dx=gripX-shoulder.x;
  const reach=(upper+lower)*0.975;
  const budget=Math.sqrt(Math.max(0.04,reach*reach-dx*dx));
  const yz=crease.clone().sub(shoulder);
  yz.x=0;
  const dist=yz.length();
  const hand=crease.clone();
  if(dist>budget)hand.addScaledVector(yz.normalize(),-(dist-budget));
  hand.x=gripX;
  return hand;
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
      const grip=thrustGrip(p.hip,p.tilt,S,lengths.upperArm,lengths.lowerArm,l.s);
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
