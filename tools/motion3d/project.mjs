// Bake small SVG keyframes from the same joints and props as the interactive
// viewer. The fallback runs even when the Three.js chunk fails to load.
import {Group} from 'three';
import {writeFile,readFile} from 'node:fs/promises';
import {model} from './model.mjs';
import {pose,dims,up,forward,offset,V} from './pose.mjs';
import {headPitch} from './limits.mjs';
import {extraRigs} from './families.mjs';
import {alternating} from './lower.mjs';
import moves from './moves.json' with {type:'json'};

function project(move){
  const figure=model(new Group(),move,dims);
  const frames=[];
  const front=/fly|pull-up|chin-up|neutral|overhand|underhand|lateral/.test(move.rig);
  const angle=front ? .36 : 1.04, c=Math.cos(angle), s=Math.sin(angle);
  const xy=p=>[p.x*c+p.z*s,-p.y+.16*(p.z*c-p.x*s)];
  const peak=alternating.has(move.rig) ? .25 : .5;
  for(const time of [0,.28,.5,.72,1]){
    const p=pose(move,time*peak);
    figure.set(p);
    figure.root.updateMatrixWorld(true);
    const lines=[];
    function add(a,b,width,color){lines.push({width,color,points:[...xy(a),...xy(b)]})}
    for(const prop of figure.props)prop.traverse(m=>{
      if(!m.geometry)return;
      const g=m.geometry;
      if(!g.boundingBox)g.computeBoundingBox();
      const size=g.boundingBox.getSize(V()).multiply(m.getWorldScale(V()));
      const axes=['x','y','z'].sort((a,b)=>size[b]-size[a]);
      const dir=axes[0], cylinder=g.type==='CylinderGeometry', plate=cylinder&&size.x>size.y;
      // Preserve a rod's axis when a sliding cable shortens to zero.
      const along=cylinder?'y':dir;
      const center=g.boundingBox.getCenter(V());
      const axis=V();axis[along]=g.boundingBox.getSize(V())[along]*.5;
      const point=n=>offset(center,axis,n).applyMatrix4(m.matrixWorld);
      const color=m.material.color.getHex()===0xff722c?1:0;
      add(point(-1),point(1),plate?size.x:Math.min(.11,size[axes[1]]),color);
    });
    const head=offset(p.shoulder,up(headPitch(move,p)),.17);
    add(p.hip,p.shoulder,.217,2);
    add(p.shoulder,head,.094,3);
    add(head,head,.205,3);
    for(const {S,E,W,H,K,A,footAngle:f} of p.sides){
      add(H,K,.117,4); add(K,A,.085,4);
      const sole=offset(A,up(f),-.048);
      add(offset(sole,forward(f),-.027),offset(sole,forward(f),.158),.075,4);
      add(S,E,.086,2);add(E,W,.071,3);add(W,W,.084,1);
    }
    frames.push(lines);
  }
  figure.dispose();
  const xs=[],ys=[];
  for(const lines of frames)for(const {points:[x,y,a,b]} of lines){xs.push(x,a);ys.push(y,b)}
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  const zoom=Math.min(208/w,176/h);
  const center=[Math.min(...xs)+w/2,Math.min(...ys)+h/2];
  return frames[0].map(({color,width},i)=>{
    const points=frames.map(lines=>lines[i].points.map((v,j)=>Math.round((v-center[j%2])*zoom+(j%2?108:122))));
    if(points.every(pt=>pt.every((n,j)=>n===points[0][j])))points.length=1;
    return [color,Math.max(1,Math.round(width*zoom)),...points.flat()];
  });
}

const rigs={},ids={};
for(const m of moves){
  if(!extraRigs.has(m.rig))continue;
  ids[m.id]=m.rig;
  rigs[m.rig]??=project(m);
}
const file=new URL('../../src/features/exercise/guides/projections.json',import.meta.url);
const data=JSON.stringify({ids,rigs}).replaceAll(']],"',']],\n"')+'\n';
if(process.argv.includes('--check')){
  if(await readFile(file,'utf8')!==data)throw Error('Päivitä varakuvat komennolla node tools/motion3d/project.mjs');
}else await writeFile(file,data);
