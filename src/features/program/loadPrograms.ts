import type { Program } from '../../types/models';
import { getDatabase, STORES } from '../../services/db';
import { migrateBuiltInProgram } from './migrateBuiltInProgram';

// Read the latest saved day and migrate it in one transaction, including when two tabs open.
export async function loadPrograms(templates: Program[]): Promise<Program[]> {
  const db = await getDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.PROGRAMS, 'readwrite');
    const store = tx.objectStore(STORES.PROGRAMS);
    const request = store.getAll();
    const programs = new Map<string, Program>();
    request.onsuccess = () => {
      for (const program of request.result as Program[]) programs.set(program.id, program);
      for (const template of templates) {
        const saved = programs.get(template.id);
        const update = saved ? migrateBuiltInProgram(saved, template) : template;
        if (update) {
          store.put(update);
          programs.set(update.id, update);
        }
      }
    };
    tx.oncomplete = () => resolve([...programs.values()]);
    tx.onabort = () => reject(tx.error ?? new Error('Could not load programs.'));
  });
}
