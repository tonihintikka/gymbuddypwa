// Named poses are illustrative. Values drive the existing demo geometry, not a prescribed range of motion.
export const rigs = {
  'goblet-squat': { title: 'Goblet-kyykky kahvakuulalla', view: '50 0 258 255', poses: { stand: 0, halfway: 0.5, squat: 1 }, draw: t => squat(t, true), top: t => squatTop(t, true) },
  'bodyweight-squat': { title: 'Kehonpainokyykky kädet edessä', view: '50 0 258 255', poses: { stand: 0, halfway: 0.5, squat: 1 }, draw: t => squat(t, false), top: t => squatTop(t, false) },
  'wall-calf-stretch': { title: 'Pohjevenytys seinää vasten, takapolvi suorana', view: '50 0 258 255', poses: { ready: 0, lean: 1 }, draw: stretch },
  'pec-fly': { title: 'Pec Fly ylhäältä, kaaviomainen vipupari', view: '0 0 360 245', poses: { open: 0, closed: 1 }, draw: fly },
};
const ink = '#203e4a', skin = '#be805e', teal = '#287775', orange = '#bc5025';
const point = p => p.map(n => n.toFixed(2)).join(',');
const line = (points, color, width) => `<polyline points="${points.map(point).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dot = ([x,y], r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const rect = (x,y,w,h,r,color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
function link([x,y], length, deg) {
  const rad = deg * Math.PI / 180;
  return [x + length * Math.sin(rad), y - length * Math.cos(rad)];
}
function joint([ax,ay], [bx,by], length, side) {
  const dx = bx-ax, dy = by-ay, distance = Math.hypot(dx,dy);
  const height = Math.sqrt(Math.max(0, length*length-distance*distance/4));
  return [(ax+bx)/2-side*dy*height/distance, (ay+by)/2+side*dx*height/distance];
}
const shoe = ([x]) => line([[x-5,231],[x+4,231],[x+16,232]],ink,7);
const floor = () => line([[65,236],[287,236]],'#a5b7ad',2);
function body(hip,shoulder) {
  const chin=link(shoulder,12,10), head=link(chin,9,3);
  return line([hip,shoulder],teal,23)+line([shoulder,chin],skin,8)+dot(head,10,skin)+dot([head[0]+8,head[1]+1],3,skin);
}
function squat(t, weighted) {
  const ankle=[169,226], knee=link(ankle,54,4+25*t), hip=link(knee,56,-7-75*t), shoulder=link(hip,55,7+26*t);
  const [x,y]=shoulder, hand=weighted?[x+19,y+8]:[x+53,y+6], elbow=weighted?[x+2,y+28]:[x+26,y+6];
  const bell=weighted ? line([[hand[0]-4,hand[1]+12],[hand[0]-4,hand[1]],[hand[0]+8,hand[1]],[hand[0]+8,hand[1]+12]],orange,4)+dot([hand[0]+2,hand[1]+16],10,orange) : '';
  return floor()+line([hip,knee,ankle],ink,15)+shoe(ankle)+body(hip,shoulder)+bell+line([shoulder,elbow,hand],skin,8);
}
function stretch(t) {
  const rear=[91,226],front=[182,226],hip=link(rear,110,30+12*t),shoulder=link(hip,55,15+9*t),palm=[224,78];
  const backKnee=link(rear,55,30+12*t),frontKnee=joint(hip,front,55,-1),elbow=joint(shoulder,palm,35,1);
  return floor()+line([[228,30],[228,234]],'#9aaea4',5)+line([hip,frontKnee,front],'#6a8188',13)+shoe(front)
    +line([hip,backKnee],ink,14)+line([backKnee,rear],orange,12)+shoe(rear)+body(hip,shoulder)+line([shoulder,elbow,palm],skin,8);
}
function fly(t) {
  let svg=rect(94,25,172,22,8,'#687981')+rect(169,40,22,84,8,'#687981')+rect(151,114,58,40,14,ink);
  for (const side of [-1,1]) {
    const pivot=[180+side*64,36],rad=(38-62*t)*Math.PI/180;
    const grip=[pivot[0]+side*119*Math.sin(rad),36+119*Math.cos(rad)];
    svg+=line([pivot,grip],teal,9)+dot(grip,7,orange)+dot(pivot,6,ink);
  }
  return svg;
}

// Overhead schematic. Both heels and feet stay fixed for the full repetition.
function squatTop(t, weighted) {
  const feetY = 142, torsoY = 128 + 9*t;
  let scene = '';
  for (const side of [-1, 1]) {
    const x = 179 + side*40;
    scene += `<g transform="rotate(${side*18} ${x} ${feetY})">`+
      rect(x-8,feetY-28,16,38,7,'#78978f')+dot([x,feetY],4,ink)+'</g>';
  }
  for (const side of [-1,1]) {
    const knee=[179+side*(35+4*t),133-18*t], hip=[179+side*17,146+11*t];
    scene+=line([hip,knee],ink,14);
  }
  scene+=rect(146,torsoY-9,66,21,10,teal);
  for(const side of [-1,1]) {
    const shoulder=[179+side*28,torsoY],hand=[179+side*(weighted?8:19),weighted?109:78];
    scene+=line([shoulder,[179+side*32,torsoY-12],hand],skin,7);
  }
  if(weighted)scene+=dot([179,107],9,orange);
  scene+=dot([179,torsoY-8],12,skin)+dot([179,torsoY-19],3,skin);
  scene+=line([[139,163],[139,182]],'#788e88',1)+line([[219,163],[219,182]],'#788e88',1)
    +line([[139,177],[219,177]],'#405a55',2)
    +'<text x="179" y="200" text-anchor="middle" fill="#203e4a" font-size="12">Kantapäiden väli</text>';
  return scene;
}
