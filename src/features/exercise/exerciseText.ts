import { setup } from './guides/content';
import type { Exercise } from '../../types/models';

export const fi = navigator.language.toLowerCase().startsWith('fi');

export function exerciseName(exercise: Exercise) {
  return fi && !exercise.isCustom && Object.prototype.hasOwnProperty.call(setup, exercise.id)
    ? setup[exercise.id][0] : exercise.name;
}

export function matchesExercise(item: Exercise, search: string) {
  const query = search.trim().toLowerCase();
  const translated = !item.isCustom && Object.prototype.hasOwnProperty.call(setup, item.id) ? setup[item.id][0] : '';
  return [item.name, translated, ...(item.aliases ?? [])].some(name => name.toLowerCase().includes(query));
}

export function exerciseDescription({ description }: Exercise) {
  return description?.[fi ? 'fi' : 'en'] || description?.[fi ? 'en' : 'fi'];
}

export const muscles = {
  Chest: 'Rinta', Back: 'Selkä', Shoulders: 'Olkapäät', Biceps: 'Hauikset',
  Triceps: 'Ojentajat', Quads: 'Etureidet', Hamstrings: 'Takareidet',
  Glutes: 'Pakarat', Calves: 'Pohkeet', Abs: 'Vatsalihakset', Other: 'Muu',
};

export const categories = {
  Push: 'Työntö', Pull: 'Veto', Legs: 'Jalat', Core: 'Keskivartalo', 'Full Body': 'Koko keho', Other: 'Muu',
};

export const sides = { Front: 'Etupuoli', Back: 'Takapuoli', Other: 'Muu' };

export function labelFor(labels: Record<string, string>, value: string) {
  return fi && Object.prototype.hasOwnProperty.call(labels, value) ? labels[value] : value;
}
