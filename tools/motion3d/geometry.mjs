import { Vector3 } from 'three';

export const V = (x=0, y=0, z=0) => new Vector3(x,y,z);
export const rad = angle => angle * Math.PI / 180;
export const up = angle => V(0, Math.cos(angle), Math.sin(angle));
export const forward = angle => V(0, -Math.sin(angle), Math.cos(angle));
export const offset = (p, dir, d) => p.clone().addScaledVector(dir, d);

// Intersection of two spheres, in the plane selected by the pole vector.
export function joint(a,b,l1,l2,pole) {
  const d = a.distanceTo(b);
  if (!Number.isFinite(d) || d>l1+l2+1e-6 || d<Math.abs(l1-l2)+1e-6) throw Error('Nivel ei yllä kohteeseen: '+d);
  const axis = b.clone().sub(a).normalize();
  const along = (l1*l1-l2*l2+d*d)/(2*d);
  const side = pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize();
  return offset(a,axis,along).addScaledVector(side,Math.sqrt(Math.max(0,l1*l1-along*along)));
}

const footAngles={'sumo-deadlift':26,squat:16,'front-squat':16,'smith-squat':16};
export const toeOut=move=>move.toeOut??footAngles[move.rig]??0;
