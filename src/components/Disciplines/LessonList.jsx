export default function LessonList({ lessons, updateStatus }) {
  return (
    <div className="card">
      <h3>Aulas em PDF</h3>
      <p className="subtitle">Estratégia · ordem por prioridade</p>
      <div className="lesson-list">
        {lessons.map(l => (
          <div key={l.id} className="lesson-item">
            <span className={`status-dot status-${l.status}`}></span>
            <span className="lesson-title">{l.title}</span>
            <select value={l.status} onChange={(e) => updateStatus(l.id, e.target.value)}>
              <option value="pendente">Pendente</option>
              <option value="estudando">Estudando</option>
              <option value="revisao">Revisão</option>
              <option value="concluido">Concluído</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}