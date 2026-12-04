import { getDatabase, STORES } from '../../services/db';
import type { Program, ProgramExercise } from '../../types/models';

export async function saveDayExercises(programId: string, dayId: string, original: ProgramExercise[], draft: ProgramExercise[]) {
  const db = await getDatabase();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORES.PROGRAMS, 'readwrite');
    const store = tx.objectStore(STORES.PROGRAMS);
    const request = store.get(programId);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error('Could not save this day.'));
    request.onsuccess = () => {
      const program: Program | undefined = request.result;
      const day = program?.days?.find(candidate => candidate.id === dayId);
      if (!program || !day || JSON.stringify(day.exercises) !== JSON.stringify(original)) {
        reject(new Error('This day has changed. Cancel and reopen the editor to see the latest version.'));
        tx.abort();
        return;
      }
      day.exercises = draft;
      store.put(program);
    };
  });
}
