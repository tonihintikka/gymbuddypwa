import {toeOut} from './geometry.mjs';
import {headPitch,thrustPalm} from './limits.mjs';
import {equipment} from './equipment.mjs';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, offset, forward, up, rad, rail } from './pose.mjs';

const navy=0x203159, dark=0x141f40, trim=0x344c79, teal=0x008f91, mint=0x41d4bd;
const skin=0xca7951, warm=0xaf5939, white=0xf5f9ff, orange=0xff722c, metal=0x91a6be;
const xAxis=V(1),yAxis=V(0,1);
const materials = new Map();
const sphere=new T.SphereGeometry(1,28,18), tube=new T.CylinderGeometry(1,1,1,24);
const profiles=new Map();

function group(parent,p=V()) {
  const g=new T.Group();
  parent.add(g);
  g.position.copy(p);
  return g;
}
function solid(parent,geom,color,p=V()) {
  if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({
    color, roughness:color===metal?.35:.72, metalness:color===metal?.32:0
  }));
  const mesh=new T.Mesh(geom,materials.get(color));
  mesh.position.copy(p);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}
function oval(parent,p,scale,color) {
  const m=solid(parent,sphere,color,p);
  m.scale.copy(scale);
  return m;
}
function box(parent,p,w,h,d,color,r=.012) {
  return solid(parent,new RoundedBoxGeometry(w,h,d,2,Math.min(w/2,h/2,d/2,r)),color,p);
}
function profile(parent,points,color) {
  const key=points.join();
  if(!profiles.has(key)){
    const curve=new T.SplineCurve(points.map(([y,r])=>new T.Vector2(r,y)));
    profiles.set(key,new T.LatheGeometry(curve.getPoints(32),28));
  }
  return solid(parent,profiles.get(key),color);
}
function align(obj,a,b,width=1,depth=width){
  const dir=b.clone().sub(a);
  obj.scale.set(width,dir.length(),depth);
  obj.position.copy(a).lerp(b,.5);
  obj.quaternion.setFromUnitVectors(yAxis,dir.normalize());
  return obj;
}
function rod(parent,a,b,r,color) {
  return align(solid(parent,tube,color),a,b,r);
}
function disc(parent,p,r,thick,color) {
  return rod(parent,offset(p,xAxis,-thick/2),offset(p,xAxis,thick/2),r,color);
}
function shoe(parent){
  const g=group(parent);
  box(g,V(0,-.076,.05),.114,.038,.286,white,.019);
  box(g,V(0,-.053,.048),.11,.042,.277,trim,.021);
  oval(g,V(0,-.037,.084),V(.054,.044,.099),navy);
  oval(g,V(0,-.012,-.014),V(.05,.06,.073),navy);
  for(const s of [-1,1]){
    const stripe=box(g,V(.053*s,-.033,.043),.006,.019,.082,mint,.003);
    stripe.rotation.x=.39;
  }
  for(let i=0;i<3;i++) box(g,V(0,.016-i*.008,.038+i*.017),.07,.009,.009,white,.004);
  return g;
}
function kettlebell(parent) {
  const g=group(parent);
  const pts=[[-.056,-.068],[-.098,-.018],[-.083,.04],[0,.047],[.083,.04],[.098,-.018],[.056,-.068]];
  const path=new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y)));
  solid(g,new T.TubeGeometry(path,48,.017,12,false),dark);
  oval(g,V(0,-.112,0),V(.099,.094,.093),orange);
  rod(g,V(0,-.201),V(0,-.187),.061,dark);
  oval(g,V(0,-.11,.091),V(.033,.033,.005),0xd24915);
  return g;
}
function makeHead(parent){
  const head=group(parent);
  oval(head,V(0,.061),V(.09,.119,.098),skin);
  oval(head,V(0,.026,.018),V(.079,.081,.087),skin);
  oval(head,V(0,.1,-.027),V(.096,.1,.095),dark);
  oval(head,V(0,.151,.008),V(.099,.063,.105),dark);
  oval(head,V(-.029,.177,.045),V(.073,.043,.073),navy);
  oval(head,V(0,.034,.103),V(.014,.019,.014),skin);
  for(const s of [-1,1]){
    oval(head,V(s*.085,.043,-.004),V(.015,.026,.016),skin);
    oval(head,V(s*.034,.06,.093),V(.006,.009,.004),dark);
    const brow=box(head,V(s*.035,.079,.092),.03,.007,.006,dark,.003);
    brow.rotation.z=-s*.12;
  }
  box(head,V(0,.002,.102),.031,.003,.003,warm,.002);
  return head;
}
function body(parent,move,len){
  const bird=['quadruped','push-up','mountain-climbers'].includes(move.rig);
  const chest=group(parent);
  const shirt=profile(chest,[[-.5,0],[-.47,.137],[-.35,.143],[-.12,.134],[.22,.177],[.36,.196],[.45,.176],[.5,.075],[.51,0]],teal);
  shirt.scale.set(1,len.spine+.068,.68);
  shirt.position.y=len.spine*.53;
  oval(chest,V(0,.01,0),V(.168,.126,.119),navy);
  oval(chest,V(0,.084),V(.15,.049,.105),dark);
  const neck=V(0,len.spine+.095,0);
  rod(chest,V(0,len.spine),neck,.059,skin);
  oval(chest,V(0,len.spine+.032,0),V(.096,.025,.089),0x006969);
  for(let i=0;i<3;i++){
    box(chest,V(-.06+i*.016,len.spine*.84,.126),.011,.019+i*.009,.008,white,.003);
  }
  const head=makeHead(parent);
  const bell=move.rig==='goblet'?kettlebell(parent):null;
  const limbs=[-1,1].map(s=>{
    const foot=shoe(parent), palm=group(parent);
    if(bird){
      oval(palm,V(0,-.024,.033),V(.043,.029,.068),skin);
      box(palm,V(0,-.034,.095),.08,.03,.109,skin,.013);
      oval(palm,V(-s*.041,-.028,.04),V(.02,.018,.045),skin);
    }else{
      oval(palm,V(),V(.045,.048,.052),skin);
      oval(palm,V(-s*.028,.014,.025),V(.024,.022,.03),skin);
    }
    const thigh=profile(parent,[[-.53,0],[-.50,.061],[-.25,.071],[.1,.089],[.34,.096],[.48,.093],[.56,0]],navy);
    const calf=profile(parent,[[-.51,0],[-.49,.044],[-.23,.043],[.16,.065],[.32,.066],[.5,.054],[.54,0]],navy);
    const arm=profile(parent,[[-.52,0],[-.5,.043],[-.12,.052],[.22,.062],[.47,.062],[.54,0]],skin);
    const sleeve=profile(parent,[[-.51,0],[-.49,.067],[-.18,.071],[.24,.077],[.52,.066],[.75,.035],[.82,0]],teal);
    const forearm=profile(parent,[[-.52,0],[-.5,.032],[-.3,.033],[.13,.048],[.34,.049],[.5,.042],[.53,0]],skin);
    const knee=oval(parent,V(),V(.069,.07,.07),navy);
    const elbow=oval(parent,V(),V(.044,.045,.045),skin);
    const hem=solid(parent,tube,mint), watch=solid(parent,tube,dark);
    return ({H,K,A,S,E,W,footAngle,handAngle})=>{
      align(thigh,K,H);
      align(calf,A,K);
      knee.position.copy(K);
      align(arm,E,S);
      align(sleeve,E.clone().lerp(S,.53),S);
      align(hem,E.clone().lerp(S,.52),E.clone().lerp(S,.58),.068);
      align(forearm,W,E);
      align(watch,W.clone().lerp(E,.08),W.clone().lerp(E,.17),.036);
      elbow.position.copy(E);
      foot.position.copy(A);
      foot.rotation.set(footAngle,rad(s*(toeOut(move))),0,'XYZ');
      palm.position.copy(W);
      if(bird){
        // The open palm points along +Z. Positive wrist pitch turns the
        // fingers toward the front of the figure from a hanging arm.
        palm.rotation.x=Math.PI/2-Math.atan2(W.z-E.z,E.y-W.y)-handAngle;
      }else if(move.rig==='thrust'){
        palm.quaternion.copy(thrustPalm(E,W));
        palm.rotateX(-handAngle);
      }else{
        palm.quaternion.copy(forearm.quaternion);
        palm.rotateX(-handAngle);
      }
    };
  });
  return p=>{
    chest.position.copy(p.hip);
    chest.rotation.set(p.tilt,p.twist??0,0,'XYZ');
    head.position.copy(offset(p.shoulder,up(p.headTilt??p.tilt),.095));
    head.rotation.set(headPitch(move,p),p.twist??0,0,'XYZ');
    if(bell) bell.position.copy(p.grip);
    p.sides.forEach((side,i)=>limbs[i](side));
  };
}

function machine(parent,move,len) {
  const {base,origin,dir,normal,angle}=rail(move);
  const board=group(parent,base);
  board.rotation.x=angle;
  box(board,V(0,-.041),.88,.08,.56,navy);
  for(let i=-6;i<=6;i++) box(board,V(0,0,i*.04),.82,.006,.013,trim,.003);
  const rails=group(parent,origin);
  rails.rotation.x=angle;
  const sled=group(parent);
  sled.rotation.x=angle;
  box(sled,V(0,.27,-.183),.49,1.04,.067,trim);
  box(sled,V(0,.3,-.148),.43,.97,.072,dark,.034);
  const pad=len.spine+.125;
  box(sled,V(0,pad,-.195),.82,.102,.107,navy);
  box(sled,V(0,.05,-.275),.88,.09,.08,metal);
  for (const s of [-1,1]) {
    const x=s*.357;
    const foot=offset(origin,dir,-.75).addScaledVector(normal,-.293);
    const cap=offset(origin,dir,.8).addScaledVector(normal,-.293);
    const back=cap.clone(); back.y=.07;
    box(parent,V(x,.065,(back.z+.54)/2),.118,.114,.54-back.z,navy);
    box(parent,V(x,back.y+(.5*(cap.y-back.y)),back.z),.094,cap.y-back.y,.092,trim);
    for(const z of [.48,back.z+.01]) box(parent,V(x,.026,z),.14,.052,.18,dark);
    box(rails,V(x,.025,-.34),.091,1.64,.083,navy);
    rod(rails,V(x,-.75,-.272),V(x,.8,-.272),.032,metal);
    for(const y of [-.698,.76]) box(rails,V(x,y,-.28),.112,.065,.185,orange);
    box(sled,V(x,.05,-.276),.096,.372,.099,trim);
    box(sled,V(s*.19,pad,-.014),.141,.089,.286,dark,.034);
    rod(sled,V(s*.268,pad-.009,-.166),V(s*.268,pad-.009,.236),.019,metal);
    rod(sled,V(s*.268,pad-.009,.13),V(s*.268,pad-.009,.26),.023,orange);
    const peg=V(x,.05,-.273);
    rod(sled,peg,V(s*.632,peg.y,peg.z),.033,metal);
    for(let i=0;i<2;i++){
      const plate=V(s*(.446+i*.062),peg.y,peg.z);
      disc(sled,plate,.213,.057,i?navy:trim);
      disc(sled,offset(plate,xAxis,s*.03),.182,.007,dark);
    }
    disc(sled,V(s*.548,peg.y,peg.z),.074,.039,orange);
    rod(parent,V(x,.1,base.z),V(x,.237,base.z),.049,trim);
    // Keep the frame connected at the bottom of the rail.
    rod(parent,V(x,.07,foot.z),V(x,foot.y,foot.z),.046,trim);
  }
  box(parent,V(0,.11,base.z),.76,.083,.08,trim);
  return p=>sled.position.copy(p.hip);
}

export function model(scene,move,lengths){
  const root=group(scene);
  const updateBody=body(root,move,lengths);
  const firstProp=root.children.length;
  const updateMachine=move.rig==='sled'?machine(root,move,lengths):equipment(root,move,lengths,{
    group,box,rod,disc,solid,tube,align,navy,dark,metal,orange,trim,teal
  });
  if(['quadruped','dead','bridge','crunches','plank','bicycle-crunches','mountain-climbers'].includes(move.rig)){
    box(root,V(0,-.018,0),.9,.034,2.38,0x879bd0,.015);
    box(root,V(0,-.015,0),.91,.013,2.39,trim,.005);
  }
  return {
    root,props:root.children.slice(firstProp),
    set(p){ updateBody(p); updateMachine?.(p); },
    dispose(){
      root.removeFromParent();
      const reusable=new Set([sphere,tube,...profiles.values()]);
      root.traverse(m=>{if(m.geometry&&!reusable.has(m.geometry))m.geometry.dispose();});
    }
  };
}
