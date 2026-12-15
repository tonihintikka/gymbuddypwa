import { useState, type ReactNode } from 'react';
import { hasGuide, openGuide } from './guide';
import { picture } from './scenes';
import type { Exercise } from '../../../types/models';
import { exerciseName, fi } from '../exerciseText';
import './guide.css';

const images = import.meta.glob<string>('./thumbs/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
const loadPlayer = () => import('../../../../tools/motion3d/player.mjs');

function Thumbnail({ id, lazy }: { id: string; lazy: boolean }) {
  const [failed, setFailed] = useState(false);
  // Match the exact precache key offline.
  const src = images['./thumbs/' + id + '.webp']?.replace(/\?no-inline$/, '');
  return src && !failed
    ? <img src={src} alt="" loading={lazy ? 'lazy' : 'eager'} onError={() => setFailed(true)} />
    : <svg aria-hidden="true" viewBox="0 0 245 215" dangerouslySetInnerHTML={{ __html: picture(id, .75) }} />;
}

export function GuideButton({ exercise, thumbnail = false, children }: {
  exercise?: Exercise;
  thumbnail?: boolean;
  children?: ReactNode;
}) {
  if (!exercise || exercise.isCustom || !hasGuide(exercise.id)) return null;
  const action = thumbnail || children ? (fi ? 'Avaa liikeohje: ' : 'Open guide: ') : (fi ? 'Liikeohje: ' : 'Exercise guide: ');
  return <button type="button" className={children ? 'catalog-row' : thumbnail ? 'training-art motion-thumbnail' : 'secondary motion-open'}
    aria-haspopup="dialog" aria-label={action + (children ? exerciseName(exercise) : exercise.name)}
    onClick={event => openGuide(exercise, event.currentTarget, fi, loadPlayer)}>
    {children ? <>
      <span className="catalog-art motion-thumbnail"><Thumbnail id={exercise.id} lazy /></span>
      {children}
    </> : thumbnail ? <Thumbnail id={exercise.id} lazy={false} /> : fi ? 'Liikeohje' : 'Exercise guide'}
  </button>;
}
