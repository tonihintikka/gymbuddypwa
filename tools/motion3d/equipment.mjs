import {extraRigs} from './families.mjs';
import { families,pressPlate,pressRail,romanPlate } from './exercises.mjs';
import {thrustBarRadius} from './limits.mjs';
import {V, offset, forward, up, rad, pose} from './pose.mjs';

// Each implement shares its contact points with the pose. Only moving parts update.
export function equipment(root, move, len, parts) {
  const {group,box,rod,disc,solid,tube,align,navy,dark,metal,orange,trim,teal}=parts;
  const k=move.rig, p=pose(move,0,len), {hip,shoulder,tilt}=p;
  const mid=sides=>sides[0].W.clone().lerp(sides[1].W,.5);
  const updates=[];
  const both=[-1,1];
  function strut(a,b,r=.033,c=trim){rod(root,a,b,r,c)}
  function support(p){
    strut(V(p.x,.05,p.z),p);
    box(root,V(p.x,.035,p.z),.57,.066,.094,navy);
  }
  function pad(center,width,length,angle=0) {
    const m=box(root,center,width,.082,length,dark,.027);
    m.rotation.x=angle;
    return m;
  }
  function link(radius,color){
    const piece=solid(root,tube,color);
    return (a,b)=>align(piece,a,b,radius);
  }
  function weight(owner,center,radius=.18) {
    disc(owner,center,radius,.062,navy);
    disc(owner,center,radius*.81,.066,orange);
    disc(owner,center,.046,.078,trim);
    disc(owner,center,.025,.099,metal);
  }

  const family=extraRigs.get(k);
  if(family)return family.equipment(root,move,len,{...parts,p,strut,support,pad,link,weight,mid,both},equipment);

  if(families.bench.includes(k)){
    const start=offset(hip,up(tilt),-.13);
    const center=offset(start,up(tilt),.5*(len.spine+.47)).addScaledVector(forward(tilt),-.15);
    pad(center,.342,len.spine+.47,tilt+Math.PI/2);
    for(const z of [-.26,.28]) support(offset(center,up(tilt),z));
    if(k==='smith'||k==='incline-bench')pad(offset(hip,V(0,-1),.142).add(V(0,0,.12)),.34,.34);
    if(k==='smith'){
      const hand=p.sides[0].W;
      for(const s of both){
        box(root,V(.56*s,.042,hand.z),.106,.084,1.26,navy);
        strut(V(.56*s,.055,hand.z),V(.56*s,hand.y+.28,hand.z),.026,metal);
        strut(V(.56*s,.055,hand.z-.47),V(.56*s,hand.y+.28,hand.z-.47),.049,trim);
        box(root,V(.56*s,hand.y+.28,hand.z-.232),.12,.087,.58,trim);
      }
    }
  }
  if(['barbell-bench','incline-bench','smith','overhead','rdl'].includes(k)){
    const bar=group(root);
    rod(bar,V(-.88),V(.88),.021,metal);
    for(const s of both){
      weight(bar,V(.7*s),k==='overhead'?.135:.18);
      if(k==='smith')rod(bar,V(.56*s,-.067),V(.56*s,.067),.046,dark);
    }
    updates.push(({sides})=>bar.position.copy(mid(sides)));
  }
  if(['dumbbell-bench','seated-press','curl','lateral','db-rdl'].includes(k)){
    for(const [i,s] of both.entries()){
      const db=group(root);
      rod(db,V(-.138),V(.138),.019,metal);
      for(const d of both){
        disc(db,V(.108*d),.075,.069,dark);
        disc(db,V(.144*d),.062,.014,orange);
      }
      updates.push(({sides,depth:q})=>{
        db.position.copy(sides[i].W);
        db.rotation.y=k==='curl'?s*(1-q)*1.33:k==='lateral'?1.57:k==='db-rdl'?s*.67:0;
      });
    }
  }
  if(families.row.includes(k)){
    support(p.pivot);
    const beam=link(.027,metal);
    const cross=group(root);
    const half=k==='close-row'?.12:.35;
    rod(cross,V(-half),V(half),.022,trim);
    const end=group(root);
    rod(end,V(0,0,-.116),V(0,0,.055),.031,metal);
    for(const z of [0,.064]){
      const plate=group(end,V(0,0,z));
      plate.rotation.y=Math.PI/2;
      weight(plate,V(),.136);
    }
    updates.push(({pivot,grip})=>{
      const dir=grip.clone().sub(pivot).normalize();
      const tip=offset(grip,dir,.225);
      beam(pivot,tip);
      cross.position.copy(grip);
      end.position.copy(tip);
      end.rotation.x=-Math.asin(dir.y);
    });
    if(k==='supported-row'){
      const mount=offset(shoulder,up(tilt),-.149).addScaledVector(forward(tilt),.154);
      pad(mount,.257,.399,tilt-Math.PI/2);
      for(const s of both){
        const bottom=V(s*.39,.051,mount.z);
        strut(bottom,mount);
        box(root,bottom,.077,.075,.68,navy);
      }
    }
  }
  if(families.seated.includes(k)||k==='leg-press'){
    const seat=offset(hip,V(0,-1),.14).add(V(0,0,.114));
    pad(seat,.5,.49);
    support(seat);
    if(k!=='pulldown'){
      const back=offset(hip,up(tilt),.257).addScaledVector(forward(tilt),-.148);
      pad(back,.382,.826,tilt+Math.PI/2);
      support(offset(back,up(tilt),-.163));
    }
    if(['pulldown','seated-curl'].includes(k)){
      const y=hip.y+.131;
      rod(root,V(-.298,y,.27),V(.298,y,.27),.059,dark);
      strut(V(.266,y,.27),V(.266,seat.y,.27));
    }
    if(k==='seated-curl'||k==='leg-press'){
      for(const {W} of p.sides){
        strut(V(W.x,seat.y,W.z),W,.024);
        strut(W.clone().add(V(0,0,-.097)),W.clone().add(V(0,0,.093)),.024,orange);
      }
    }
  }
  if(k==='seated-curl'){
    const knee=p.sides[1].K;
    const axle=V(.336,knee.y,knee.z);
    support(axle);
    disc(root,axle,.074,.058,orange);
    const arm=link(.028,metal),roller=link(.056,dark);
    // Roller sits behind both shins and rotates around the knee axis.
    updates.push(({sides})=>{
      const {K,A,footAngle}=sides[1];
      const point=K.clone().lerp(A,.81).addScaledVector(forward(footAngle+Math.PI),.094);
      const end=V(axle.x,point.y,point.z);
      arm(axle,end);roller(V(-.245,point.y,point.z),end);
    });
  }
  if(k==='leg-press'){
    const slide=group(root);
    const n=up(pressPlate);
    const direction=up(pressRail);
    slide.rotation.x=pressPlate;
    box(slide,V(0,-.04),.79,.08,.56,navy);
    for(let i=-5;i<=5;i++)box(slide,V(0,0,.042*i),.71,.006,.014,trim);
    const high=offset(p.sides[1].A,n,-.095);
    for(const s of both){
      const top=offset(high,direction,.19);top.x=s*.428;
      const base=offset(top,direction,-.957);
      strut(base,top,.033,metal);support(top);support(base);
      box(root,top,.098,.093,.094,orange);
      disc(slide,V(s*.448,-.067,0),.132,.081,dark);
    }
    updates.push(({sides})=>{
      slide.position.copy(offset(sides[1].A,n,-.095));
      slide.position.x=0;
    });
  }
  if(k==='lever'){
    const axle=p.pivot;
    pad(V(0,-.042),.83,.56);
    const frame=group(root,axle);
    for(const s of both){
      const foot=V(s*.38,.055,axle.z);
      box(root,V(foot.x,.041,(foot.z+.24)/2),.093,.082,.41-foot.z,trim);
      const pivot=V(foot.x,axle.y,foot.z);
      strut(foot,pivot,.047,navy); disc(root,pivot,.081,.11,orange);
      const contact=V(.38*s,.24,1.02);
      rod(frame,V(foot.x),contact,.045,trim);
      const peg=V(s*.38,.169,.727);
      rod(frame,peg,V(s*.65,.169,.727),.029,metal);
      for(const x of [.472,.54])weight(frame,V(s*x,.169,.727),.182);
    }
    rod(frame,V(-.397,.34,.951),V(.397,.34,.951),.042,navy);
    for(const s of both){
      box(frame,V(.19*s,.341,1.016),.142,.092,.29,dark,.03);
      rod(frame,V(.258*s,.322,.96),V(.258*s,.322,1.296),.021,orange);
    }
    updates.push(({depth})=>frame.rotation.x=rad(24*depth));
  }
  if(k==='thrust'){
    const center=V(0,p.shoulder.y-.153,p.shoulder.z);
    pad(center,1.01,.36);
    for(const x of [-.397,.397])support(center.clone().add(V(x)));
    const bar=group(root);
    rod(bar,V(-.88),V(.88),thrustBarRadius,metal);
    for(const s of both)weight(bar,V(.7*s),.18);
    updates.push(frame=>bar.position.copy(frame.bar));
  }
  if(k==='extension'){
    const foot=offset(p.sides[0].A,up(romanPlate),-.136);
    foot.x=0;
    pad(foot,.59,.35,romanPlate);
    const contact=offset(hip,forward(rad(41)),.136).addScaledVector(up(rad(41)),-.125);
    pad(contact,.46,.352,rad(41)-Math.PI/2);
    support(contact);
    const leg=p.sides[0].A.clone().lerp(hip,.144);
    leg.z-=.105;
    strut(V(-.28,leg.y,leg.z),V(.28,leg.y,leg.z),.063,dark);
    for(const s of both){
      const bottom=V(.257*s,.045,leg.z);
      strut(bottom,V(bottom.x,leg.y,leg.z));
      strut(bottom,V(bottom.x,.045,contact.z));
    }
  }
  if(['pulldown','pallof','pushdown','face-pull'].includes(k)){
    const pull=k==='pulldown',pallof=k==='pallof',rope=k==='face-pull';
    const tower=V(pallof?.99:0,0,pull?.784:pallof?.24:1.04);
    const y=pull?p.sides[1].W.y+.21:pallof?shoulder.y-.09:rope?shoulder.y+.14:shoulder.y+.54;
    const spool=V(pallof?.9:0,y,pull?.2:tower.z-.066);
    box(root,V(tower.x,.053,tower.z),.494,.106,.47,navy);
    for(const s of both){
      const x=tower.x+.13*s;
      strut(V(x,.095,tower.z),V(x,y,tower.z),.025,metal);
    }
    box(root,V(tower.x,y,tower.z),.38,.087,.135,trim);
    strut(V(tower.x,y,tower.z),spool,.032);
    disc(root,spool,.063,.078,dark);
    const cable=link(.009,dark);
    const stack=group(root,tower);
    for(let i=0;i<7;i++)box(stack,V(0,.154+.045*i,0),.326,.039,.18,i===6?orange:trim);
    const ropes=[link(.014,navy),link(.014,navy)];
    const initial=spool.distanceTo(mid(p.sides));
    updates.push(({sides})=>{
      const center=mid(sides);
      if(rope)center.z+=.237;
      cable(spool,center);
      stack.position.y=Math.max(0,center.distanceTo(spool)-initial+(rope?.237:0));
      sides.forEach(({W},i)=>ropes[i](center,rope?W:center.clone().lerp(W,pull?1.39:1.26)));
    });
  }
  return p=>updates.forEach(update=>update(p));
}
