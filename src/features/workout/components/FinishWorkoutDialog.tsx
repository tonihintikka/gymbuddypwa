import { WorkoutDialog } from './WorkoutDialog';
import { fi } from '../workoutText';
import { useState } from 'react';

interface FinishWorkoutDialogProps {
  programName?: string;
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
  programName,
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

  const title = hasSets ? (fi ? 'Lopetetaanko treeni?' : 'Finish workout?')
    : (fi ? 'Ei kirjattuja sarjoja' : 'No sets logged');
  const discard = fi ? 'Hylkää treeni' : 'Discard workout';

  if (confirmingDiscard) {
    return <WorkoutDialog key="discard" title={fi ? 'Hylätäänkö treeni?' : 'Discard this workout?'} onClose={keepTraining}>
      <p>{hasSets ? (fi ? 'Kirjatut sarjat poistetaan.' : 'The logged sets are deleted.')
        : (fi ? 'Treenissä ei ole sarjoja.' : 'Nothing has been logged, so nothing is lost.')}</p>
      <div className="dialog-actions finish-dialog-actions">
        <button className="finish-dialog-danger" onClick={onDiscard}>{discard}</button>
        <button className="secondary" onClick={() => setConfirmingDiscard(false)}>{fi ? 'Takaisin' : 'Back'}</button>
      </div>
    </WorkoutDialog>;
  }

  return <WorkoutDialog title={title} onClose={keepTraining} busy={isSaving}>
    {programName && <strong>{programName}</strong>}
    <p>{hasSets ? (fi ? 'Tallenna treeni historiaan tai jatka treeniä.' : 'Save the workout to History, or keep training.')
      : (fi ? 'Tyhjää treeniä ei tallenneta.' : 'No sets are logged in this workout, so it is not saved.')}</p>
    {saveError && <p className="finish-dialog-error" role="alert">{saveError}</p>}
    <div className="dialog-actions finish-dialog-actions">
      {hasSets && <button className="finish-dialog-primary" onClick={onSave} disabled={isSaving}>
        {isSaving ? (fi ? 'Tallennetaan…' : 'Saving...') : (fi ? 'Tallenna treeni' : 'Save workout')}
      </button>}
      <button className="secondary" onClick={keepTraining} disabled={isSaving}>
        {fi ? 'Jatka treeniä' : 'Keep training'}
      </button>
      <button className="finish-dialog-discard" onClick={() => setConfirmingDiscard(true)} disabled={isSaving}>
        {discard}
      </button>
    </div>
  </WorkoutDialog>;
};
