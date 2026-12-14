import { useState } from 'react';
import { hasGuide,openGuide } from './guide';
import { picture } from './scenes';
import type { Exercise } from '../../../types/models';
import './guide.css';

const images=import.meta.glob<string>('./thumbs/*.webp',{eager:true,query:'?url&no-inline',import:'default'});
const loadPlayer=()=>import('../../../../tools/motion3d/player.mjs');

export function GuideButton({exercise,thumbnail=false}:{exercise?:Exercise,thumbnail?:boolean}){
  const [failed,setFailed]=useState(false);
  if(!exercise || !hasGuide(exercise.id)) return null;
  const fi=navigator.language.toLowerCase().startsWith('fi');
  // Vite may leave its build flag on the URL. Match the exact precache key offline.
  const src=images['./thumbs/'+exercise.id+'.webp']?.replace(/\?no-inline$/,'');
  const action=thumbnail?(fi?'Avaa liikeohje: ':'Open guide: '):(fi?'Liikeohje: ':'Exercise guide: ');
  return <button type="button" className={thumbnail?'training-art motion-thumbnail':'secondary motion-open'}
    aria-haspopup="dialog" aria-label={action+exercise.name}
    onClick={e=>openGuide(exercise,e.currentTarget,fi,loadPlayer)}>
    {thumbnail ? src && !failed ? <img src={src} alt="" onError={()=>setFailed(true)} />
      : <svg aria-hidden="true" viewBox="0 0 245 215" dangerouslySetInnerHTML={{__html:picture(exercise.id,.75)}} />
      : fi?'Liikeohje':'Exercise guide'}
  </button>;
}
