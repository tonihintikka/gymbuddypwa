import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {V, pose, rad} from './pose.mjs';
import {overlay} from './overlay.mjs';
import {model} from './model.mjs';

export const views = {
  'Viisto':[-52,15], 'Sivu':[-90,3], 'Etu':[0,2], 'Taka':[180,4], 'Ylä':[0,90]
};
export function stage(canvas,{thumbnail=false}={}){
  const markers=canvas.parentElement.querySelector('#markers');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,30);
  const scene=new T.Scene();
  scene.add(new T.HemisphereLight(0xfffaff,0xd1ddff,1.85));
  const key=new T.DirectionalLight(0xfff2dc,2.1);
  key.position.set(-2.2,5,3);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});
  key.shadow.normalBias=.006;
  key.shadow.bias=-.0002;
  scene.add(key);
  const edge=new T.DirectionalLight(0xb4e4ff,2);
  edge.position.set(1,3,-4);scene.add(edge);
  const floor=new T.Mesh(new T.PlaneGeometry(18,18),new T.ShadowMaterial({opacity:.16,color:0x274275}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-.002;
  floor.receiveShadow=true;
  scene.add(floor);
  const mat=new T.Group();scene.add(mat);
  function stripe(start,end,radius,w,opacity) {
    const m=new T.Mesh(new T.RingGeometry(radius,radius+w,160,1,start,end-start),
      new T.MeshBasicMaterial({transparent:true,opacity,color:0x7393cc,depthWrite:false,side:T.DoubleSide}));
    m.rotation.x=-Math.PI/2;
    m.position.y=-.003;
    mat.add(m);
  }
  stripe(0,Math.PI*2,0,.998,.065);
  stripe(0,Math.PI*2,.992,.005,.35);
  stripe(0,Math.PI*2,1.122,.003,.18);
  const ticks=Array.from({length:60},(_,i)=>
    new T.RingGeometry(1.012,i%5?1.028:1.062,3,1,i*Math.PI/30,.006));
  const marks=new T.Mesh(mergeGeometries(ticks),new T.MeshBasicMaterial({
    transparent:true,opacity:.43,color:0x7393cc,depthWrite:false
  }));
  marks.rotation.x=-Math.PI/2;
  marks.position.y=-.003;
  mat.add(marks);
  const shade=document.createElement('canvas');
  shade.width=shade.height=128;
  const ctx=shade.getContext('2d');
  const g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(39,53,100,.32)');g.addColorStop(1,'rgba(39,53,100,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(shade),transparent:true,depthWrite:false
  }));
  blob.rotation.x=-Math.PI/2;scene.add(blob);

  if(thumbnail) mat.visible=blob.visible=floor.visible=false;
  let figure, move, lengths, points, zoom=1, azimuth, elevation;
  function setModel(next,measures) {
    move=next;lengths=measures;
    figure?.dispose();
    figure=model(scene,move,lengths);
    const bird=move.rig==='quadruped',hack=move.rig==='sled';
    mat.position.z=hack?-.28:0;
    mat.scale.setScalar(bird?1.32:hack?1.19:.76);
    blob.position.set(0,-.001,hack?-.28:0);
    blob.scale.set(bird?1.6:hack?1.65:1.04,bird?3.35:hack?3.2:.81,1);
    // Fit a full cycle, so the camera stays put while the athlete moves.
    points=[];
    for(const t of [0,.12,.25,.375,.5,.75]){
      figure.set(pose(move,t,measures));
      figure.root.updateMatrixWorld(true);
      figure.root.traverse(m=>{
        if(!m.geometry)return;
        if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
        const {min:a,max:b}=m.geometry.boundingBox;
        for(const x of [a.x,b.x])for(const y of [a.y,b.y])for(const z of [a.z,b.z]){
          points.push(V(x,y,z).applyMatrix4(m.matrixWorld));
        }
      });
    }
    fit();
  }
  function fit(){
    if(!points)return;
    const a=rad(azimuth),e=rad(elevation);
    const direction=V(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
    const right=V(Math.cos(a),0,-Math.sin(a));
    camera.up.crossVectors(direction,right).normalize();
    const range=new T.Box3();
    const local=V();
    for(const p of points) range.expandByPoint(local.set(p.dot(right),p.dot(camera.up),0));
    const center=range.getCenter(V());
    const axis=right.multiplyScalar(center.x).addScaledVector(camera.up,center.y);
    camera.position.copy(axis).addScaledVector(direction,6);
    camera.lookAt(axis);
    const aspect=canvas.clientWidth/canvas.clientHeight;
    const size=range.getSize(V());
    const hh=Math.max(.42,size.y/2,size.x/2/aspect)*1.105/zoom;
    Object.assign(camera,{top:hh,bottom:-hh,left:-hh*aspect,right:hh*aspect});
    camera.updateProjectionMatrix();
  }
  function view(name){
    [azimuth,elevation]=views[name];
    if(name==='Viisto'&&['quadruped','bridge','dead','thrust','barbell-bench','dumbbell-bench','leg-press'].includes(move?.rig)) {azimuth=-61;elevation=24;}
    if(name==='Viisto' && ['barbell-bench','dumbbell-bench','incline-bench'].includes(move?.rig)){azimuth=-38;elevation=32;}
    if(name==='Viisto' && ['pallof','lateral','close-row','t-row'].includes(move?.rig)){azimuth=-25;elevation=22;}
    if(name==='Viisto' && move?.rig==='calf'){azimuth=-112;elevation=8;}
    zoom=1;
    fit();
  }
  view('Viisto');
  return {
    setModel, view,
    release(){figure?.dispose();figure=null;points=null;},
    resize(){renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);fit();},
    rotate(dx,dy){
      azimuth+=dx*.55;
      elevation=T.MathUtils.clamp(elevation+dy*.43,0,90);
      fit();
    },
    zoom(step){zoom=T.MathUtils.clamp(zoom+step,.8,1.7);fit();},
    draw(t,joints,overhead){
      const p=pose(move,t,lengths);
      figure.set(p);
      renderer.render(scene,camera);
      overlay(markers,camera,move,p,joints,overhead);
    }
  };
}
