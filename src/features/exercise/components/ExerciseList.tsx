import { useState } from 'react';
import type { Exercise, MuscleGroup, ExerciseCategory } from '../../../types/models';
import { useExerciseFilters } from '../hooks/useExerciseFilters';
import { GuideButton } from '../guides/GuideButton';
import { hasGuide } from '../guides/guide';
import { categories, exerciseDescription, exerciseName, fi, labelFor, muscles } from '../exerciseText';
import { WorkoutDialog } from '../../workout/components/WorkoutDialog';
import './Catalog.css';

interface ExerciseListProps {
  exercises: Exercise[];
  loading?: boolean;
  initiallyOwn?: boolean;
  onAddExercise?: () => void;
  onEdit?: (exercise: Exercise) => void;
  onPick?: (id: string) => void;
}

function CatalogRow({ item, onEdit, onPick }: Pick<ExerciseListProps, 'onEdit' | 'onPick'> & { item: Exercise }) {
  const [reading, setReading] = useState(false);
  const name = exerciseName(item);
  const description = exerciseDescription(item);
  const editing = item.isCustom && onEdit;
  const meta = [
    item.isCustom && (fi ? 'Oma' : 'Custom'),
    item.muscleGroup && labelFor(muscles, item.muscleGroup),
    item.category && labelFor(categories, item.category),
  ].filter(Boolean).join(' · ');
  const info = <>
    <span className="catalog-label"><strong>{name}</strong><small>{meta}</small></span>
    {!onPick && <span className={editing ? 'catalog-link' : 'catalog-arrow'} aria-hidden="true">{editing ? (fi ? 'Muokkaa' : 'Edit') : '›'}</span>}
  </>;
  const fallback = <>
    <span className="catalog-art" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M5 24h38M10 18v12m6-17v22m16-22v22m6-17v12" />
      </svg>
    </span>
    {info}
  </>;

  return <li>
    {!item.isCustom && hasGuide(item.id)
      ? <GuideButton exercise={item}>{info}</GuideButton>
      : editing || description
        ? <button type="button" className="catalog-row" aria-haspopup="dialog"
            aria-label={(editing ? (fi ? 'Muokkaa: ' : 'Edit: ') : (fi ? 'Avaa liikeohje: ' : 'Open guide: ')) + name}
            onClick={() => editing ? editing(item) : setReading(true)}>{fallback}</button>
        : <div className="catalog-row">{fallback}</div>}
    {onPick && <button type="button" className="catalog-pick" aria-label={(fi ? 'Lisää: ' : 'Add: ') + name}
      onClick={() => onPick(item.id)}>{fi ? 'Lisää' : 'Add'}</button>}
    {reading && <WorkoutDialog title={name} onClose={() => setReading(false)}><p>{description}</p></WorkoutDialog>}
  </li>;
}

export function ExerciseList({ exercises, loading, initiallyOwn, onAddExercise, onEdit, onPick }: ExerciseListProps) {
  const filters = useExerciseFilters(exercises, initiallyOwn);
  const { search, muscleGroup, category, groupByBase, own, groups, count } = filters;
  const [expanded, setExpanded] = useState(false);
  const customCount = exercises.filter(item => item.isCustom).length;
  const active = [muscleGroup, category, groupByBase].filter(Boolean).length;
  const searchLabel = fi ? 'Etsi liikettä' : 'Search exercises';

  if (loading && !exercises.length) return <p>{fi ? 'Ladataan liikkeitä…' : 'Loading exercises...'}</p>;

  function groupName(base: string) {
    const item = exercises.find(exercise => !exercise.isCustom && exercise.name === base);
    return item ? exerciseName(item) : base;
  }

  return <section className="catalog">
    {!onPick && <div className="catalog-title">
      <h2>{fi ? 'Liikekirjasto' : 'Exercises'}</h2>
      {onAddExercise && <button type="button" onClick={onAddExercise} aria-haspopup="dialog">
        <span aria-hidden="true">＋ </span>{fi ? 'Lisää liike' : 'Add Exercise'}
      </button>}
    </div>}
    <div className="catalog-search">
      <input type="search" aria-label={searchLabel} placeholder={searchLabel + '...'}
        value={search} onChange={event => filters.setSearch(event.target.value)} />
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {fi ? 'Suodata' : 'Filters'}{active > 0 && ' (' + active + ')'}
      </button>
    </div>
    {expanded && <div className="catalog-filters">
      <select aria-label={fi ? 'Lihasryhmä' : 'Muscle Group'} value={muscleGroup}
        onChange={event => filters.setMuscleGroup(event.target.value as MuscleGroup | '')}>
        <option value="">{fi ? 'Kaikki lihasryhmät' : 'All muscle groups'}</option>
        {Object.keys(muscles).map(key => <option key={key} value={key}>{labelFor(muscles, key)}</option>)}
      </select>
      <select aria-label={fi ? 'Liiketyyppi' : 'Category'} value={category}
        onChange={event => filters.setCategory(event.target.value as ExerciseCategory | '')}>
        <option value="">{fi ? 'Kaikki tyypit' : 'All categories'}</option>
        {Object.keys(categories).map(key => <option key={key} value={key}>{labelFor(categories, key)}</option>)}
      </select>
      <button type="button" aria-pressed={groupByBase} onClick={() => filters.setGroupByBase(!groupByBase)}>
        {fi ? 'Ryhmittele perusliikkeen mukaan' : 'Group by Base Exercise'}
      </button>
      <button type="button" onClick={filters.reset}>{fi ? 'Tyhjennä' : 'Clear all'}</button>
    </div>}
    <div className="catalog-tabs">
      <button type="button" aria-pressed={!own} onClick={() => filters.setOwn(false)}>
        {fi ? 'Kaikki' : 'All'} ({exercises.length})
      </button>
      <button type="button" aria-pressed={own} onClick={() => filters.setOwn(true)}>
        {fi ? 'Omat' : 'Custom'} ({customCount})
      </button>
    </div>
    {count === 0 && <div className="catalog-empty" role="status">
      <p>{own && !customCount ? (fi ? 'Et ole vielä lisännyt omia liikkeitä.' : 'No custom exercises yet.')
        : fi ? 'Liikkeitä ei löytynyt.' : 'No exercises found.'}</p>
      <button type="button" onClick={filters.reset}>{fi ? 'Näytä kaikki' : 'Show all'}</button>
    </div>}
    {Array.from(groups, ([group, items]) => <div key={group}>
      {group && <h3>{groupName(group)}</h3>}
      <ul>{items.map(item => <CatalogRow key={item.id} item={item} onEdit={onEdit} onPick={onPick} />)}</ul>
    </div>)}
  </section>;
}
