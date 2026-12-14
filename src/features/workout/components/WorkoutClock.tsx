import { useEffect, useState } from 'react';
import { formatElapsed } from '../../../utils/dateFormatters';
import { fi } from '../workoutText';

function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let interval: number;
    const update = () => setNow(Date.now());
    const resume = () => {
      clearInterval(interval);
      if (document.hidden) return;
      update();
      interval = window.setInterval(update, 1000);
    };
    resume();
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pageshow', resume);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('pageshow', resume);
    };
  }, []);
  return now;
}

export function WorkoutClock({ start }: { start: Date }) {
  const now = useNow();
  return <span role="timer" aria-label={fi ? 'Treenin kesto' : 'Elapsed time'}>{formatElapsed(start, new Date(now))}</span>;
}

export function RestClock({ until, onSkip }: { until: number; onSkip: () => void }) {
  const seconds = Math.max(0, Math.ceil((until - useNow()) / 1000));
  return <div className="rest-clock">
    {seconds > 0
      ? <span role="timer">{fi ? 'Palautus' : 'Rest'} {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
      : <span role="status">{fi ? 'Palautusaika päättyi' : 'Rest complete'}</span>}
    <button type="button" className="text-link" onClick={onSkip}>
      {seconds > 0 ? (fi ? 'Ohita' : 'Skip') : (fi ? 'Sulje' : 'Dismiss')}
    </button>
  </div>;
}
