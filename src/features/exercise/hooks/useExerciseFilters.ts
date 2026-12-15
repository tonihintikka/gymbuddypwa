import { useState } from 'react';
import type { Exercise, ExerciseCategory, MuscleGroup } from '../../../types/models';
import { matchesExercise } from '../exerciseText';

export function useExerciseFilters(exercises: Exercise[], initiallyOwn = false) {
  const [search, setSearch] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | ''>('');
  const [category, setCategory] = useState<ExerciseCategory | ''>('');
  const [groupByBase, setGroupByBase] = useState(false);
  const [own, setOwn] = useState(initiallyOwn);

  const reset = () => {
    setSearch('');
    setMuscleGroup('');
    setCategory('');
    setOwn(false);
    setGroupByBase(false);
  };

  const filtered = exercises.filter(item =>
    (!own || item.isCustom) && (!muscleGroup || item.muscleGroup === muscleGroup)
    && (!category || item.category === category) && matchesExercise(item, search));

  const groups = new Map<string, Exercise[]>();
  for (const item of filtered) {
    const key = groupByBase ? item.baseExercise || item.name : '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }

  return {
    search, setSearch, muscleGroup, setMuscleGroup, category, setCategory,
    groupByBase, setGroupByBase, own, setOwn, reset, groups, count: filtered.length,
  };
}
