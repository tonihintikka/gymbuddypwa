/**
 * Holds back a waiting service worker while the user is mid-workout.
 * Applying the update reloads the page, so it waits until nothing holds it.
 * The active workout survives a reload (see activeWorkoutStore), but the
 * summary screen and a half-typed set do not.
 */
type Applier = (reloadPage?: boolean) => Promise<void> | void;

let applier: Applier | null = null;
let updateReady = false;
const holds = new Set<string>();

function applyIfIdle() {
  if (!updateReady || holds.size > 0 || !applier) return;
  updateReady = false;
  void applier(true);
}

export function setUpdateApplier(fn: Applier) {
  applier = fn;
  applyIfIdle();
}

export function markUpdateReady() {
  updateReady = true;
  applyIfIdle();
}

export function holdUpdates(reason: string) {
  holds.add(reason);
}

export function releaseUpdates(reason: string) {
  holds.delete(reason);
  applyIfIdle();
}

export function resetPwaUpdateForTests() {
  applier = null;
  updateReady = false;
  holds.clear();
}
