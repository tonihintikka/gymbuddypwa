import projections from './projections.json';

// Side-view key poses: shoulder, hip, knee, ankle, elbow, hand. Coordinates are schematic.
type Pose = [number,number,number,number,number,number,number,number,number,number,number,number];
type Scene = { start: Pose; end: Pose; kit: string; detail?: string };
const standing: Pose=[115,67,113,119,116,159,115,199,119,93,122,116];
function arms(base: Pose, elbowX:number, elbowY:number, handX:number, handY:number): Pose {
  return [...base.slice(0,8),elbowX,elbowY,handX,handY] as Pose;
}
function scene(kit:string,start:Pose,end:Pose,detail?:string):Scene {return {kit,start,end,detail};}
const bench:Pose=[93,131,150,132,174,151,176,194,88,103,94,77];
const incline:Pose=[96,99,140,132,169,152,172,194,94,72,97,47];
const hinge:Pose=[146,107,103,125,124,159,115,199,145,133,141,158];
const row:Pose=[148,97,105,126,126,160,119,199,150,123,150,150];
const seat:Pose=[125,77,125,133,165,136,166,196,143,54,151,30];
const squat:Pose=[121,111,96,151,146,153,129,196,135,130,140,108];
const supported:Pose=[143,88,118,129,134,160,129,196,145,110,147,90];
const lowHack:Pose=[117,122,94,162,149,154,129,196,119,144,121,124];
const pull=(kit:string,detail?:string)=>scene(kit,row,arms(row,125,120,143,123),detail);
const originals: Record<string,Scene> = {
 'bench-press':scene('barbell-bench',bench,arms(bench,74,151,86,124)),
 'dumbbell-bench-press':scene('dumbbell-bench',bench,arms(bench,71,146,79,119)),
 'incline-bench-press':scene('incline-bench',incline,arms(incline,75,117,86,91)),
 'smith-incline-bench-press':scene('smith',incline,arms(incline,76,117,97,91)),
 'angled-t-bar-row':pull('supported-row'), 't-bar-row':pull('t-row'), 't-bar-row-close-grip':pull('t-row','close'),
 'romanian-deadlift':scene('barbell',standing,hinge), 'dumbbell-romanian-deadlift':scene('dumbbell',standing,hinge),
 'overhead-press':scene('barbell',arms(standing,135,88,130,61),arms(standing,120,40,117,13)),
 'dumbbell-shoulder-press':scene('seated-press',arms(seat,143,97,143,70),arms(seat,132,51,129,24)),
 'lat-pulldown':scene('pulldown',seat,arms(seat,143,106,144,80)),
 'tricep-pushdown':scene('pushdown',arms(standing,120,94,144,83),arms(standing,120,94,126,120)),
 'dumbbell-curl':scene('dumbbell',standing,arms(standing,119,93,135,71)),
 'lateral-raise':scene('front-raise',standing,standing),
 'face-pull':scene('face-pull',arms(standing,141,72,166,72),arms(standing,98,77,124,63)),
 'pallof-press':scene('pallof',arms(standing,129,91,129,70),arms(standing,142,69,166,68)),
 'bird-dog':scene('bird',[143,103,88,114,87,159,53,162,146,132,147,162],[143,103,88,114,49,111,13,110,170,102,197,101]),
 'dead-bug':scene('dead',[91,158,142,160,143,119,106,117,91,131,91,106],[91,158,142,160,179,149,215,154,66,147,40,146]),
 'glute-bridge':scene('bridge',[73,175,124,175,153,142,175,174,93,174,114,175],[73,175,117,150,155,134,175,174,93,174,114,175]),
 'hip-thrust':scene('thrust',[78,135,115,165,149,146,155,196,94,154,114,159],[78,135,123,135,161,141,155,196,100,147,122,134]),
 'goblet-squat':scene('goblet',[124,68,118,119,131,158,129,196,140,90,142,68],squat),
 'hack-squat':scene('hack',supported,lowHack),
 'lever-squat-plate-loaded':scene('lever',supported,[125,119,99,159,149,154,129,196,127,141,129,121]),
 'leg-press':scene('leg-press',[65,113,96,151,135,130,166,106,79,135,96,145],[65,113,96,151,119,111,145,129,79,135,96,145]),
 'calf-raise':scene('calf',standing,[115,57,113,109,116,149,115,189,119,83,122,106]),
 'leg-curl':scene('seated-curl',[91,86,94,140,137,142,178,143,106,108,116,128],[91,86,94,140,137,142,124,182,106,108,116,128]),
 'back-extension':scene('extension',[90,128,132,161,157,184,179,203,101,149,100,132],[85,175,132,161,157,184,179,203,105,182,98,173]),
};
const projected: Record<string,number[][]> = projections.rigs;
export const scenes:Record<string,Scene | {kit:string; strokes:number[][]}> = {
  ...originals,
  'cable-face-pull':originals['face-pull'],
  ...Object.fromEntries(Object.entries(projections.ids).map(([id,kit])=>[id,{kit,strokes:projected[kit]}]))
};

// Each stroke contains its palette index and width followed by one static
// segment or five samples of a moving segment. See tools/motion3d/project.mjs.
function projectedPicture(strokes:number[][],progress:number){
  const colors=['#708394','#de6121','#007f80','#ba724a','#203159'];
  const frame=Math.min(1,Math.max(0,progress))*4;
  const from=Math.min(3,Math.floor(frame)),fraction=frame-from;
  return strokes.map(row=>{
    const point=(i:number)=>{
      if(row.length===6)return row[i];
      const j=i+from*4;
      return Math.round((row[j]+(row[j+4]-row[j])*fraction)*10)/10;
    };
    return line([[point(2),point(3)],[point(4),point(5)]],colors[row[0]],row[1]);
  }).join('');
}
type Point=[number,number];
const ink='#263b48', teal='#277a76', skin='#bd7d58', orange='#a64c27', steel='#80929a', pale='#c6d1d2';
function line(points:Point[],color:string,width:number){return `<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;}
function dot([x,y]:Point,r:number,c:string){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;}
export function picture(id:string,t:number,top=false):string{
 const s=scenes[id]; if(!s)return '';
 if('strokes' in s)return projectedPicture(s.strokes,t);
 const seg=(x:number,y:number,a:number,b:number,c=steel,w=5)=>line([[x,y],[a,b]],c,w);
 const [sx,sy,hx,hy,kx,ky,ax,ay,ex,ey,wx,wy]=s.start.map((v,i)=>Math.round((v+(s.end[i]-v)*t)*10)/10);
 const k=s.kit;
 if(top && k==='goblet'){
  return seg(96,151,88,125,ink,12)+seg(154,151,162,125,ink,12)+seg(96,171,154,171,steel,2)+seg(96,166,96,176)+seg(154,166,154,176)+seg(105,126+6*t,145,126+6*t,teal,18)+line([[105,126],[108,111],[121,108]],skin,7)+line([[145,126],[142,111],[129,108]],skin,7)+dot([125,108],8,orange)+dot([125,120+6*t],12,skin);
 }
 if(k==='pallof'){
  // Overhead view: the cable pulls across the direction the hands travel.
  const handY=123-45*t;
  return seg(60,186,65,161,ink,10)+seg(147,186,142,161,ink,10)+seg(78,141,130,141,teal,18)
    +line([[78,141],[70+16*t,131-28*t],[103,handY]],skin,7)
    +line([[130,141],[138-16*t,131-28*t],[106,handY]],skin,7)
    +dot([104,138],11,skin)+seg(198,117,105,handY,orange,3)+dot([198,117],6,ink);
 }
 if(k==='front-raise'){
  const ang=t*1.48,x=31*Math.sin(ang),y=31*Math.cos(ang);
  let frame=seg(80,204,173,204,pale,2)+seg(116,124,111,199,ink,12)+seg(135,124,140,199,ink,12)+seg(111,200,101,200,ink)+seg(140,200,150,200,ink)+seg(125,77,125,124,teal,28)+dot([125,55],12,skin);
  for(const d of [-1,1]){const hand:Point=[125+d*(17+1.6*x),78+1.6*y];frame+=line([[125+d*13,78],[125+d*(16+x),78+y],hand],skin,8)+dot(hand,6,orange);}
  return frame;
 }
 let bg=seg(27,205,224,205,pale,2),prop='';
 const benchPad=(x:number,y:number,a:number,b:number)=>seg(x,y,a,b,ink,8)+seg(a,b,a,200,steel,4);
 if(k.includes('bench')||k==='smith')bg+=benchPad(sx-13,sy+6,hx+3,hy+6);
 if(k==='smith')bg+=seg(97,36,97,157,pale,4);
 if(k==='thrust')bg+=benchPad(43,142,82,142);
 if(['seated-press','pulldown','seated-curl','leg-press'].includes(k))bg+=benchPad(hx-14,hy+7,hx+19,hy+7);
 if(k==='leg-press')bg+=seg(55,105,91,157,ink,8)+seg(115,167,196,86,pale,5)+seg(ax-9,ay-12,ax+11,ay+13,ink,7);
 if(k==='hack'){
   const cx=hx-15,cy=hy-12;
   bg+=line([[55,202],[161,202],[161,54]],steel,5)+seg(57,195,160,54,steel,6)
     +seg(cx,cy,hx,hy,steel,7)+seg(sx-5,sy-4,hx-5,hy,ink,8)
     +seg(sx-7,sy-6,sx+8,sy-1,ink,7)+dot([cx,cy],7,orange)+dot([cx,cy],2,ink);
 }
 if(k==='lever')bg+=seg(51,67,sx,sy,steel,6)+dot([51,67],6,ink)+seg(sx-7,sy-2,sx+8,sy-2,ink,8);
 if(k==='hack'||k==='lever')bg+=seg(107,201,156,194,steel,5);
 if(k.includes('row')){bg+=seg(44,191,wx,wy,steel,4)+dot([44,191],4,ink);prop=dot([wx-6,wy+2],7,orange);if(k==='supported-row')bg+=benchPad(133,118,151,103);}
 if(k==='extension')bg+=seg(129,166,174,204,steel,7)+seg(121,155,138,167,ink,9);
 if(k==='seated-curl')prop=seg(kx,ky,ax,ay,steel,4)+dot([ax,ay-2],7,orange);
 if(['pulldown','pushdown','face-pull','pallof'].includes(k)){
 const pulley:Point=k==='pulldown'?[153,12]:k==='pushdown'?[186,30]:k==='pallof'?[60,76]:[211,65];
 bg+=seg(pulley[0],pulley[1],pulley[0],202,steel,5)+line([pulley,[wx,wy]],orange,2)+dot(pulley,5,ink);
 if(k==='pulldown')bg+=seg(133,128,153,128,ink,7);
  if(k==='pulldown')prop=seg(wx-13,wy,wx+12,wy,ink,4);
 }
 if(k==='bird')bg+=line([[sx,sy],[138,132],[139,162]],pale,8)+line([[hx,hy],[92,159],[62,162]],pale,10)+seg(18,167,209,167,pale,2);
 if(k==='dead')bg+=line([[sx,sy],[93,132],[94,105]],pale,7)+line([[hx,hy],[145,122],[109,119]],pale,9)+seg(25,168,221,168,pale,2);
 if(k==='bridge')bg+=seg(35,181,203,181,pale,2);
 const len=Math.hypot(sx-hx,sy-hy),head:Point=[sx+17*(sx-hx)/len,sy+17*(sy-hy)/len];
 const shoe:Point=k==='bird'||k==='dead'?[ax-9,ay+1]:k==='calf'?[130,201]:[ax+10,ay+1];
 const person=line([[hx,hy],[kx,ky],[ax,ay]],ink,11)+line([[ax,ay],shoe],ink,6)+seg(hx,hy,sx,sy,teal,16)+dot(head,10,skin)+line([[sx,sy],[ex,ey],[wx,wy]],skin,7);
 if(k==='barbell'||k==='barbell-bench'||k==='incline-bench'||k==='smith'||k==='thrust')prop+=dot([wx,wy],9,orange)+dot([wx,wy],3,ink);
 if(k.includes('dumbbell')||k==='seated-press')prop+=seg(wx-6,wy,wx+6,wy,orange,5)+dot([wx-6,wy],4,orange)+dot([wx+6,wy],4,orange);
 if(k==='goblet')prop+=dot([wx,wy+8],8,orange);
 if(s.detail==='close'){
   // Inset from above: the hands share the narrow handle.
   bg+=line([[194,82],[204,72],[214,82]],steel,4)+dot([196,80],4,skin)+dot([212,80],4,skin);
 }
 return bg+person+prop;
}
