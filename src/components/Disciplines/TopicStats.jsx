export default function TopicStats({ topics, logs }) {
  return (
    <div className="card">
      <h3>Questões por tópico</h3>
      <p className="subtitle">cadernos no TEC Concursos</p>
      <div className="topic-list">
        {topics.map(t => {
          const topicLogs = logs.filter(l => l.question_topic_id === t.id);
          const total = topicLogs.reduce((s, l) => s + l.total_questions, 0);
          const correct = topicLogs.reduce((s, l) => s + l.correct_questions, 0);
          const acc = total > 0 ? Math.round((correct/total)*100) : 0;
          return (
            <div key={t.id} className="topic-item">
              <div className="topic-header">
                <span>{t.topic_name}</span>
                <span>{acc}%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{width: `${acc}%`}}></div></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}