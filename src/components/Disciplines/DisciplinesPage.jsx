import { useState } from 'react';
import DisciplineDetail from './DisciplineDetail';
import LessonList from './LessonList';
import TopicStats from './TopicStats';
import './DisciplinesPage.css';

export default function DisciplinesPage({ data }) {
  const { disciplineStats } = data;
  const [selectedId, setSelectedId] = useState(disciplineStats[0]?.id);
  const selected = disciplineStats.find(d => d.id === selectedId) || disciplineStats[0];

  if (!selected) return null;

  return (
    <div className="disciplines-page">
      <h1 className="page-title">Disciplinas</h1>
      <div className="chip-bar">
        <div className="chip-bar-scroll">
          {disciplineStats.map(d => (
            <button key={d.id} className={`chip ${d.id === selectedId ? 'chip--active' : ''}`} onClick={() => setSelectedId(d.id)}>
              <span className="chip-abbr">{d.abbreviation}</span>
              {d.name}
            </button>
          ))}
        </div>
      </div>
      <DisciplineDetail discipline={selected} />
      <div className="disciplines-columns">
        <LessonList lessons={selected.lessons} updateStatus={data.updateLessonStatus} />
        <TopicStats topics={selected.questionTopics} logs={selected.questionLogs} />
      </div>
    </div>
  );
}