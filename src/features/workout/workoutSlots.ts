import type { LoggedExercise } from '../../types/models';

export interface WorkoutSlot {
  indices: number[];
  current: number;
}

// A change of equipment splits the log, but not the program position.
export function workoutSlots(entries: LoggedExercise[]) {
  const slots = new Map<string, WorkoutSlot>();
  entries.forEach((entry, index) => {
    const key = entry.programRow ? 'row:' + entry.programRow.index : entry.slotId ?? 'entry:' + index;
    const slot = slots.get(key) ?? { indices: [], current: index };
    slot.indices.push(index);
    slot.current = index;
    slots.set(key, slot);
  });
  return Array.from(slots.values());
}

export function locateSlot(entries: LoggedExercise[], index: number) {
  const slots = workoutSlots(entries);
  const position = slots.findIndex(slot => slot.indices.includes(index));
  return { slots, position, slot: slots[position] };
}
