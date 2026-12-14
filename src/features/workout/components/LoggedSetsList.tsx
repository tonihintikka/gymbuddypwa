import { fi } from '../workoutText';
import { SetLog } from '../../../types/models';

interface LoggedSetsListProps {
  sets: SetLog[];
  names?: string[];
  onDeleteSet?: (index: number) => void;
}

export const LoggedSetsList = ({ 
  sets, names,
  onDeleteSet 
}: LoggedSetsListProps) => {
  if (sets.length === 0) {
    return (
      <div className="no-sets">
        {fi ? 'Ei kirjattuja sarjoja.' : 'No sets logged yet. Log your first set!'}
      </div>
    );
  }

  if (names) return <section className="training-sets">
    <h2>{fi ? 'Kirjatut sarjat' : 'Logged Sets'}</h2>
    <ol>{sets.map((set, index) => <li key={set.id ?? index}>
      <div>
        <strong>{index + 1}. {names[index]}</strong>
        <div>{fi ? set.weight.toLocaleString('fi-FI') : set.weight} kg × {set.reps}{set.rir != null && ' · RIR ' + set.rir}
          {set.isFailure && (fi ? ' · Uupumukseen' : ' · Failure')}
          {set.isPaused && (fi ? ' · Pysäytys' : ' · Paused')}
          {set.isSlowEccentric && (fi ? ' · Hidas lasku' : ' · Slow eccentric')}
        </div>
      </div>
      {onDeleteSet && <button className="text-link" aria-label={(fi ? 'Poista sarja ' : 'Delete set ') + (index + 1)}
        onClick={() => onDeleteSet(index)}>{fi ? 'Poista' : 'Delete'}</button>}
    </li>)}</ol>
  </section>;

  return (
    <div className="logged-sets-list">
      <h4>Logged Sets</h4>
      <div className="sets-table-scroll">
      <table className="sets-table">
        <thead>
          <tr>
            <th>Set</th>
            <th>Weight</th>
            <th>Reps</th>
            <th>RIR</th>
            <th>Modifiers</th>
            {onDeleteSet && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {sets.map((set, index) => (
            <tr key={index} className="set-row">
              <td>{index + 1}</td>
              <td>{set.weight} kg</td>
              <td>{set.reps}</td>
              <td>{set.rir != null ? set.rir : '–'}</td>
              <td>
                {(set.isFailure || set.isPaused || set.isSlowEccentric) ? (
                  <div className="set-modifiers-list">
                    {set.isFailure && <span className="modifier failure">F</span>}
                    {set.isPaused && <span className="modifier paused">P</span>}
                    {set.isSlowEccentric && <span className="modifier slow">S</span>}
                  </div>
                ) : (
                  '-'
                )}
              </td>
              {onDeleteSet && (
                <td>
                  <button 
                    className="delete-set-btn"
                    onClick={() => onDeleteSet(index)}
                  >
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};
