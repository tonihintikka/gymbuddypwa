import { beforeEach, describe, expect, it, vi } from 'vitest';
import { holdUpdates, markUpdateReady, releaseUpdates, resetPwaUpdateForTests, setUpdateApplier } from './pwaUpdate';

describe('pwaUpdate', () => {
  const apply = vi.fn();

  beforeEach(() => {
    resetPwaUpdateForTests();
    apply.mockReset();
    setUpdateApplier(apply);
  });

  it('applies an update at once when nothing holds it', () => {
    markUpdateReady();
    expect(apply).toHaveBeenCalledWith(true);
  });

  it('waits while a workout is active and applies after release', () => {
    holdUpdates('active-workout');
    markUpdateReady();
    expect(apply).not.toHaveBeenCalled();
    releaseUpdates('active-workout');
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('waits until every hold is released', () => {
    holdUpdates('active-workout');
    holdUpdates('workout-summary');
    markUpdateReady();
    releaseUpdates('active-workout');
    expect(apply).not.toHaveBeenCalled();
    releaseUpdates('workout-summary');
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('applies only once', () => {
    markUpdateReady();
    releaseUpdates('x');
    expect(apply).toHaveBeenCalledTimes(1);
  });
});
