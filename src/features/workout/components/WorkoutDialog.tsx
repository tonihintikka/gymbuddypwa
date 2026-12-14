import { useEffect, useRef, type ReactNode } from 'react';
import { fi } from '../workoutText';

export function WorkoutDialog({ title, onClose, children, busy = false }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (dialog.showModal) dialog.showModal();
    else dialog.open = true;
    return () => dialog.close?.();
  }, []);
  return <dialog ref={ref} className="workout-sheet" aria-label={title} onCancel={event => {
    event.preventDefault();
    if (!busy) onClose();
  }}>
    <header>
      <h2>{title}</h2>
      <button type="button" className="secondary" disabled={busy} onClick={onClose}>{fi ? 'Sulje' : 'Close'}</button>
    </header>
    <div className="workout-sheet-content">{children}</div>
  </dialog>;
}
