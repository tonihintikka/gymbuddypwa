import * as lower from './lower.mjs';
import * as press from './press.mjs';
import * as limbs from './limbs.mjs';
import * as pull from './pull.mjs';

export const extraRigs=new Map();
for(const rig of ['squat', 'front-squat', 'smith-squat', 'lunge', 'dumbbell-lunge', 'plank', 'crunches', 'bicycle-crunches', 'mountain-climbers'])extraRigs.set(rig,lower);
for(const rig of ['decline-bench', 'incline-db-bench', 'db-fly', 'cable-fly', 'flat-smith', 'push-up', 'chest-dip', 'decline-press', 'incline-press', 'pec-fly', 'close-bench', 'tricep-dip'])extraRigs.set(rig,press);
for(const rig of ['front-raise', 'cable-lateral-raise', 'machine-lateral-raise', 'smith-shoulder-press', 'barbell-curl', 'hammer-curl', 'preacher-curl', 'cable-curl', 'skull-crusher', 'dumbbell-skull-crusher', 'overhead-tricep-extension', 'rope-tricep-pushdown', 'leg-extension'])extraRigs.set(rig,limbs);
for(const rig of ['pull-up', 'chin-up', 'wide-overhand', 'close-neutral', 'underhand', 'wide-neutral', 'barbell-row', 'dumbbell-row', 'seated-cable-row', 'wide-t-row', 'deadlift', 'sumo-deadlift', 'smith-row', 'rear-delt-fly'])extraRigs.set(rig,pull);
