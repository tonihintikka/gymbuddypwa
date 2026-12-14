import { hasGuide,openGuide } from './guide';
import type { Exercise } from '../../../types/models';
import './guide.css';

export function GuideButton({exercise}:{exercise?:Exercise}){
  if(!exercise || !hasGuide(exercise.id)) return null;
  const fi=navigator.language.toLowerCase().startsWith('fi');
  return <button type="button" className="secondary motion-open" aria-haspopup="dialog"
    aria-label={(fi?'Liikeohje: ':'Exercise guide: ')+exercise.name}
    onClick={e=>openGuide(exercise,e.currentTarget,fi)}>{fi?'Liikeohje':'Exercise guide'}</button>;
}
