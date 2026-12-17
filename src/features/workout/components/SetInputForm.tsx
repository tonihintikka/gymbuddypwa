import { fi } from '../workoutText';
import { useEffect, useRef, useState } from 'react';
import { ProgramExercise } from '../../../types/models';
import { formatKg } from '../rir';
import { singleTargetReps } from '../setFormDefaults';
import { parseWeightInput } from '../parseWeight';

const RIR_VALUES = [0, 1, 2, 3, 4, 5] as const;

export interface SetDraft {
  weight: string;
  reps: string;
  isFailure: boolean;
  isPaused: boolean;
  isSlowEccentric: boolean;
  rir: number | null;
}

interface SetInputFormProps {
  drafts?: Map<string, SetDraft>;
  draftKey?: string;
  waitingForSave?: boolean;
  onLogSet: (
    weight: number,
    reps: number,
    isFailure?: boolean,
    isPaused?: boolean,
    isSlowEccentric?: boolean,
    rir?: number,
  ) => void;
  programExercise?: ProgramExercise;
  /** Filled into the weight field when weightPresetNonce changes. */
  weightPreset?: number;
  weightPresetNonce?: number;
  /** Starting values. The parent remounts the form (key) for each exercise. */
  initialWeight?: string;
  initialReps?: string;
  /** Weight and reps to copy into the form when `nonce` changes. */
  pickedSet?: { weight: number; reps: number; nonce: number } | null;
  /** Number of the set being logged (sets already logged + 1). */
  setNumber?: number;
}

export const SetInputForm = ({
  waitingForSave, drafts, draftKey,
  onLogSet,
  programExercise,
  weightPreset,
  weightPresetNonce = 0,
  initialWeight = '',
  initialReps = singleTargetReps(programExercise?.targetReps),
  pickedSet = null,
  setNumber = 1,
}: SetInputFormProps) => {
  const draft = draftKey ? drafts?.get(draftKey) : undefined;
  const [weight, setWeight] = useState(draft?.weight ?? initialWeight);
  const [reps, setReps] = useState(draft?.reps ?? initialReps);
  const [isFailure, setIsFailure] = useState(draft?.isFailure ?? false);
  const [isPaused, setIsPaused] = useState(draft?.isPaused ?? false);
  const [isSlowEccentric, setIsSlowEccentric] = useState(draft?.isSlowEccentric ?? false);
  const [rir, setRir] = useState<number | null>(draft?.rir ?? null);
  const form = useRef<HTMLFormElement>(null);
  const submitted = useRef(false);
  const lastTap = useRef(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (draftKey) drafts?.set(draftKey, { weight, reps, isFailure, isPaused, isSlowEccentric, rir });
  }, [draftKey, drafts, weight, reps, isFailure, isPaused, isSlowEccentric, rir]);

  useEffect(() => {
    if (waitingForSave || !submitted.current) return;
    submitted.current = false;
    setSaved(true);
    const timeout = setTimeout(() => setSaved(false), 650);
    return () => clearTimeout(timeout);
  }, [waitingForSave, setNumber]);

  useEffect(() => {
    const element = form.current;
    const viewport = window.visualViewport;
    if (!element || !viewport) return;
    const scroll = element.closest('.app-content');
    const button = element.querySelector('.log-set-btn');
    if (!scroll || !button) return;

    let frame = 0;
    const reveal = () => {
      frame = 0;
      const focused = element.querySelector('.set-input-row input:focus');
      if (!focused) return;

      // iOS may pan the visual viewport after the keypad has already resized it.
      // Measure both edges again, including the space occupied by the status bar.
      const nav = document.querySelector('.app-nav');
      const top = viewport.offsetTop + (parseFloat(getComputedStyle(scroll).scrollPaddingTop) || 8);
      const bottom = Math.min(viewport.height + viewport.offsetTop, nav?.getBoundingClientRect().top ?? Infinity) - 8;
      if (bottom <= top) return;
      const field = focused.getBoundingClientRect();
      const formTop = element.getBoundingClientRect().top;
      const buttonBottom = button.getBoundingClientRect().bottom;
      // Prefer the field itself when there isn't room for the label and button.
      const start = buttonBottom - formTop <= bottom - top ? formTop : field.top;
      const delta = Math.min(start - top, Math.max(0, buttonBottom - bottom));
      if (Math.abs(delta) >= 1) scroll.scrollTop += delta;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(reveal);
    };
    viewport.addEventListener('resize', schedule);
    viewport.addEventListener('scroll', schedule);
    window.addEventListener('scroll', schedule);
    element.addEventListener('focusin', schedule);
    element.addEventListener('input', schedule);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', schedule);
      viewport.removeEventListener('scroll', schedule);
      window.removeEventListener('scroll', schedule);
      element.removeEventListener('focusin', schedule);
      element.removeEventListener('input', schedule);
    };
  }, []);

  useEffect(() => {
    if (!weightPresetNonce || weightPreset == null || Number.isNaN(weightPreset)) return;
    setWeight(formatKg(weightPreset));
  }, [weightPresetNonce, weightPreset]);

  useEffect(() => {
    if (!pickedSet) return;
    setWeight(formatKg(pickedSet.weight));
    setReps(String(pickedSet.reps));
  }, [pickedSet]);

  // WebKit can still send a compatibility mousedown after a cancelled pointerdown.
  const keepInputFocus = (event: React.MouseEvent) => {
    if (form.current?.querySelector('.set-input-row input:focus')) event.preventDefault();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const weightNum = parseWeightInput(weight);
    const repsNum = parseInt(reps.toString(), 10);

    if (waitingForSave || submitted.current || weightNum === null || isNaN(repsNum) || repsNum <= 0) {
      return;
    }

    const now = performance.now();
    if (lastTap.current && now - lastTap.current < 350) return;
    lastTap.current = now;
    submitted.current = true;
    setSaved(false);
    onLogSet(weightNum, repsNum, isFailure, isPaused, isSlowEccentric, rir ?? undefined);

    // Weight and reps stay: people usually repeat the set. RIR and modifiers reset.
    setIsFailure(false);
    setIsPaused(false);
    setIsSlowEccentric(false);
    setRir(null);
  };

  return (
    <form ref={form} className="set-input-form" onSubmit={handleSubmit}>
      <div className="set-input-row">
        <div className="form-group">
          <label htmlFor="weight">{fi ? 'Paino (kg)' : 'Weight'}</label>
          <input
            id="weight"
            // Text, not number: WebKit rejects "62,5" in a number input and blocks the
            // submit without a message. The decimal keypad on a comma region has only ",".
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="kg"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="reps">{fi ? 'Toistot' : 'Reps'}</label>
          <input
            id="reps"
            type="number"
            inputMode="numeric"
            min="1"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            placeholder={programExercise?.targetReps || 'reps'}
            required
          />
        </div>
      </div>

      <button
        type="submit"
        onPointerDown={keepInputFocus}
        onMouseDown={keepInputFocus}
        className="log-set-btn" data-saved={saved}
        disabled={waitingForSave || parseWeightInput(weight) === null || !reps}
      >
        {waitingForSave ? (fi ? 'Tallennetaan…' : 'Awaiting save…') : (fi ? 'Kirjaa sarja ' : 'Log set ') + setNumber}
      </button>

      <span className="visually-hidden" aria-live="polite">{saved && (fi ? 'Sarja kirjattu' : 'Set saved')}</span>
      <div className="rir-picker">
        <span className="rir-picker-label" id="rir-picker-label">
          {fi ? 'Toistovara (RIR) · vapaaehtoinen' : 'Reps in reserve (optional)'}
          {programExercise?.targetRir != null && (
            <span className="rir-picker-target"> · {fi ? 'tavoite' : 'target'} {programExercise.targetRir}</span>
          )}
        </span>
        <div className="rir-buttons" role="group" aria-labelledby="rir-picker-label">
          {RIR_VALUES.map(value => (
            <button
              key={value}
              type="button"
              className="rir-btn"
              aria-pressed={rir === value}
              aria-label={`RIR ${value}`}
              onClick={() => setRir(current => (current === value ? null : value))}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="set-modifiers">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={isFailure}
            onChange={(e) => setIsFailure(e.target.checked)}
            onTouchEnd={(e) => {
              e.preventDefault();
              setIsFailure(!isFailure);
            }}
          />
          {fi ? 'Uupumukseen' : 'Failure'}
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={isPaused}
            onChange={(e) => setIsPaused(e.target.checked)}
            onTouchEnd={(e) => {
              e.preventDefault();
              setIsPaused(!isPaused);
            }}
          />
          {fi ? 'Pysäytys' : 'Paused'}
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={isSlowEccentric}
            onChange={(e) => setIsSlowEccentric(e.target.checked)}
            onTouchEnd={(e) => {
              e.preventDefault();
              setIsSlowEccentric(!isSlowEccentric);
            }}
          />
          {fi ? 'Hidas lasku' : 'Slow Eccentric'}
        </label>
      </div>
    </form>
  );
};
