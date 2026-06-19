import './DisciplineProgress.css';

function getAccuracyColor(accuracy) {
  if (accuracy >= 80) return 'green';
  if (accuracy >= 66) return 'yellow';
  return 'red';
}

export default function DisciplineProgress({ disciplines = [] }) {
  return (
    <div className="discipline-card">
      <h3 className="discipline-card-title">Progresso por disciplina</h3>
      <div className="discipline-grid">
        {disciplines.map((d) => (
          <div className="discipline-row" key={d.id}>
            <div className="discipline-abbr">{d.abbreviation}</div>
            <div className="discipline-info">
              <div className="discipline-name">{d.name}</div>
              <div className="discipline-bar-row">
                <span className="discipline-progress-label">{d.progress}%</span>
                <div className="discipline-progress-bar">
                  <div
                    className="discipline-progress-fill"
                    style={{ width: `${d.progress}%` }}
                  />
                </div>
                <span
                  className={`discipline-accuracy ${getAccuracyColor(d.accuracy)}`}
                >
                  {d.accuracy}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
