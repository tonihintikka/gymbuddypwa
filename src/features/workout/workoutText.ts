import { setup } from '../exercise/guides/content';
import type { Exercise } from '../../types/models';

export const fi = navigator.language.toLowerCase().startsWith('fi');

export function exerciseName(exercise: Exercise) {
  return fi && !exercise.isCustom && Object.prototype.hasOwnProperty.call(setup, exercise.id)
    ? setup[exercise.id][0] : exercise.name;
}

const days: Record<string, string> = {
  'Day 1 - Upper A': 'Ylävartalo A',
  'Day 2 - Lower A': 'Alavartalo A',
  'Day 3 - Upper B': 'Ylävartalo B',
  'Day 4 - Lower B': 'Alavartalo B',
  'Day 5 - Upper C': 'Ylävartalo C',
};

export function dayTitle(name: string) {
  return fi && Object.prototype.hasOwnProperty.call(days, name) ? days[name] : name;
}

const notes: Record<string, string> = {
  'Activation: squeeze the glutes at the top, keep it light. Rest ~45 s.': 'Pidä kuorma kevyenä ja jännitä pakarat ylhäällä. Palautus noin 45 s.',
  'Main hinge: push the hips back, neutral spine. Rest 2-3 min.': 'Vie lantiota taakse ja pidä selkä neutraalina. Palautus 2–3 min.',
  'Glute focus: ribs down, full hip extension without arching the lower back. Rest ~2 min.': 'Ojenna lantio ilman alaselän notkistusta. Palautus noin 2 min.',
  'Moderate knee-dominant work, keep it light. Rest ~90 s.': 'Pidä kuorma kevyenä. Palautus noin 90 s.',
  'Rest ~60 s.': 'Palautus noin 60 s.',
  'Deep core: keep the lower back gently on the floor. Rest ~45 s.': 'Pidä alaselkä kevyesti lattiassa. Palautus noin 45 s.',
  'Activation: slow and controlled, hips level. Rest ~45 s.': 'Liiku hitaasti ja pidä lantio vaakatasossa. Palautus noin 45 s.',
  'Main glute lift: ribs down, full hip extension without arching the lower back. Rest ~2 min.': 'Ojenna lantio ilman alaselän notkistusta. Palautus noin 2 min.',
  'Lighter, glute-focused hinge: round the upper back slightly, squeeze the glutes, stop at a straight line. Rest ~90 s.': 'Pyöristä yläselkää hieman, jännitä pakarat ja nouse vartalo suoraksi. Palautus noin 90 s.',
  'Moderate knee-dominant work, moderate load. Rest ~90 s.': 'Kohtuullinen kuorma. Palautus noin 90 s.',
  'Anti-rotation: resist the pull, do not twist. Rest ~45 s.': 'Vastusta vetoa ja pidä vartalo paikallaan. Palautus noin 45 s.',
};

export function workoutNote(note: string) {
  return fi && Object.prototype.hasOwnProperty.call(notes, note) ? notes[note] : note;
}
