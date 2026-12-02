import { useState } from 'react';

interface FinishWorkoutDialogProps {
  isOpen: boolean;
  /** True when at least one set is logged in any exercise. */
  hasSets: boolean;
  isSaving: boolean;
  saveError: string | null;
  onSave: () => void;
  onKeepTraining: () => void;
  onDiscard: () => void;
}

export const FinishWorkoutDialog = ({
  isOpen,
  hasSets,
  isSaving,
  saveError,
  onSave,
  onKeepTraining,
  onDiscard,
}: FinishWorkoutDialogProps) => {
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  if (!isOpen) return null;

  const keepTraining = () => {
    setConfirmingDiscard(false);
    onKeepTraining();
  };

  if (confirmingDiscard) {
    return (
      <div className="dialog-overlay">
        <div className="dialog-content" role="dialog" aria-modal="true" aria-labelledby="discard-workout-title">
          <div className="dialog-header">
            <h2 id="discard-workout-title">Discard this workout?</h2>
          </div>
          <div className="dialog-body">
            <p>{hasSets ? 'The logged sets are deleted.' : 'Nothing has been logged, so nothing is lost.'}</p>
          </div>
          <div className="dialog-actions finish-dialog-actions">
            <button type="button" className="finish-dialog-danger" onClick={onDiscard}>
              Discard workout
            </button>
            <button type="button" className="secondary" onClick={() => setConfirmingDiscard(false)}>
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dialog-overlay">
      <div className="dialog-content" role="dialog" aria-modal="true" aria-labelledby="finish-workout-title">
        <div className="dialog-header">
          <h2 id="finish-workout-title">{hasSets ? 'Finish workout?' : 'No sets logged'}</h2>
        </div>
        <div className="dialog-body">
          {hasSets ? (
            <p>Save the workout to History, or keep training.</p>
          ) : (
            <p>No sets are logged in this workout, so it is not saved.</p>
          )}
          {saveError && (
            <p className="finish-dialog-error" role="alert">
              {saveError}
            </p>
          )}
        </div>
        <div className="dialog-actions finish-dialog-actions">
          {hasSets && (
            <button type="button" className="finish-dialog-primary" onClick={onSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save workout'}
            </button>
          )}
          <button type="button" className="secondary" onClick={keepTraining} disabled={isSaving}>
            Keep training
          </button>
          <button
            type="button"
            className="finish-dialog-discard"
            onClick={() => setConfirmingDiscard(true)}
            disabled={isSaving}
          >
            Discard workout
          </button>
        </div>
      </div>
    </div>
  );
};
