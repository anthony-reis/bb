export default function DisciplineDetail({ discipline }) {
  return (
    <div className="card discipline-detail">
      <div className="discipline-detail-header">
        <div className="discipline-badge">{discipline.abbreviation}</div>
        <div>
          <h2>{discipline.name}</h2>
          <p>Peso: {discipline.weight}</p>
        </div>
      </div>
      <div className="discipline-stats-row">
        <div>Progresso: {discipline.progress}%</div>
        <div>Acerto: {discipline.accuracy}% (Meta: {discipline.accuracy_goal * 100}%)</div>
      </div>
    </div>
  );
}