import { useState, type FormEvent } from 'react';
import type { Exercise } from '../../../types/models';
import { categories, fi, labelFor, muscles, sides } from '../exerciseText';

export interface AddExerciseFormProps {
  exercise?: Exercise;
  onAdd: (exercise: Omit<Exercise, 'id' | 'isCustom'>) => Promise<boolean>;
  onCancel?: () => void;
  onDelete?: () => Promise<boolean>;
  onBusy?: (busy: boolean) => void;
}

function Options({ labels }: { labels: Record<string, string> }) {
  return <>
    <option value="">{fi ? 'Ei valittu' : 'Unspecified'}</option>
    {Object.keys(labels).map(key => <option key={key} value={key}>{labelFor(labels, key)}</option>)}
  </>;
}

export function AddExerciseForm({ exercise, onAdd, onCancel, onDelete, onBusy }: AddExerciseFormProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lang = fi ? 'fi' : 'en';
  const other = fi ? 'en' : 'fi';

  async function save(action: () => Promise<boolean>, failure: string) {
    if (busy) return;
    setBusy(true);
    onBusy?.(true);
    setError('');
    try {
      if (await action()) onCancel?.();
      else setError(failure);
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const name = value('name');
    if (!name) {
      setError(fi ? 'Anna liikkeelle nimi.' : 'Exercise name cannot be empty');
      form.querySelector('input')?.focus();
      return;
    }
    const description = { fi: value('fi'), en: value('en') };
    const aliases = value('aliases') === exercise?.aliases?.join(', ')
      ? exercise.aliases : value('aliases').split(',').map(term => term.trim()).filter(Boolean);
    const failure = exercise ? (fi ? 'Muokkaus epäonnistui.' : 'Failed to save changes')
      : (fi ? 'Liikkeen lisäys epäonnistui.' : 'Failed to add exercise');
    void save(async () => {
      const ok = await onAdd({
        name,
        muscleGroup: value('muscleGroup') as Exercise['muscleGroup'] || undefined,
        category: value('category') as Exercise['category'] || undefined,
        side: value('side') as Exercise['side'] || undefined,
        baseExercise: value('base') || name,
        aliases: aliases?.length ? aliases : undefined,
        description: description.fi || description.en ? description : undefined,
      });
      if (ok && !exercise) form.reset();
      return ok;
    }, failure);
  }

  function remove() {
    if (!exercise || !onDelete) return;
    if (window.confirm(fi ? 'Poistetaanko liike ”' + exercise.name + '”? Ohjelmista ja historiasta voi kadota liikkeen nimi.'
      : 'Delete “' + exercise.name + '”? Programs and history may lose its name.')) {
      void save(onDelete, fi ? 'Poistaminen epäonnistui.' : 'Failed to delete exercise');
    }
  }

  return <form className="catalog-editor" onSubmit={submit}>
    <fieldset disabled={busy}>
      <label>{fi ? 'Liikkeen nimi' : 'Exercise Name'}
        <input name="name" defaultValue={exercise?.name} aria-required="true" />
      </label>
      <div className="catalog-pair">
        <label>{fi ? 'Lihasryhmä' : 'Muscle Group'}
          <select name="muscleGroup" defaultValue={exercise?.muscleGroup ?? ''}><Options labels={muscles} /></select>
        </label>
        <label>{fi ? 'Liiketyyppi' : 'Category'}
          <select name="category" defaultValue={exercise?.category ?? ''}><Options labels={categories} /></select>
        </label>
      </div>
      <label>{fi ? 'Liikeohje' : 'Exercise guide'}
        <textarea name={lang} rows={3} defaultValue={exercise?.description?.[lang]}
          placeholder={fi ? 'Esim. laitteen säädöt ja suoritus' : 'Equipment settings and technique'} />
      </label>
      <p>{fi ? 'Ohje näkyy treenin aikana Liikeohje-painikkeesta.' : 'Open this text with Exercise guide during a workout.'}</p>
      <details>
        <summary>{fi ? 'Lisätiedot' : 'More details'}</summary>
        <label>{fi ? 'Muut nimet (erota pilkulla)' : 'Other names (comma-separated)'}
          <input name="aliases" defaultValue={exercise?.aliases?.join(', ')} />
        </label>
        <label>{fi ? 'Kehon puoli' : 'Side'}
          <select name="side" defaultValue={exercise?.side ?? ''}><Options labels={sides} /></select>
        </label>
        <label>{fi ? 'Perusliike' : 'Base Exercise (optional)'}
          <input name="base" defaultValue={exercise?.baseExercise !== exercise?.name ? exercise?.baseExercise : ''} />
        </label>
        <label>{fi ? 'Ohje englanniksi' : 'Guide in Finnish'}
          <textarea name={other} rows={3} defaultValue={exercise?.description?.[other]} />
        </label>
      </details>
      {error && <p role="alert">{error}</p>}
      <div className="catalog-pair">
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>{fi ? 'Peruuta' : 'Cancel'}</button>}
        <button type="submit">{busy ? (fi ? 'Odota…' : 'Saving...') : exercise ? (fi ? 'Tallenna' : 'Save changes') : (fi ? 'Lisää liike' : 'Add Exercise')}</button>
      </div>
      {exercise && onDelete && <button type="button" className="catalog-remove" onClick={remove}>
        {fi ? 'Poista liike' : 'Delete exercise'}
      </button>}
    </fieldset>
  </form>;
}
