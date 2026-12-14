import { fi } from '../workoutText';
import { LastSession, formatSetSummary } from '../rir';
import { formatSessionDate } from '../../../utils/dateFormatters';
import { SetLog } from '../../../types/models';

interface LastSessionRowProps {
  session: LastSession;
  /** Tapping a set copies its weight and reps into the set form. */
  onPickSet: (set: SetLog) => void;
}

/** "Last time · 12 Nov" and every set of that exercise in that workout. */
export const LastSessionRow = ({ session, onPickSet }: LastSessionRowProps) => (
  <div className="last-session" aria-label={fi ? 'Edellinen treeni' : 'Last time'}>
    <span className="last-session-label">{fi ? 'Edellinen treeni · ' + new Date(session.date).toLocaleDateString('fi-FI') : 'Last time · ' + formatSessionDate(session.date)}</span>
    <ul className="last-session-sets">
      {session.sets.map((set, index) => (
        <li key={index}>
          {index > 0 && <span className="last-session-sep" aria-hidden="true"> · </span>}
          <button type="button" className="last-session-set" onClick={() => onPickSet(set)}>
            {fi ? formatSetSummary(set).replace('.', ',') : formatSetSummary(set)}
          </button>
        </li>
      ))}
    </ul>
  </div>
);
