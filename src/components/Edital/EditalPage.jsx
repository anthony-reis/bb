import EditalAccordion from './EditalAccordion';
import './Edital.css';

export default function EditalPage({ data }) {
  return (
    <div className="edital-page">
      <h1 className="page-title">Cobertura do edital</h1>
      <div className="edital-list">
        {data.disciplineStats.map(d => (
          <EditalAccordion key={d.id} discipline={d} toggleTopic={data.toggleEditalTopic} />
        ))}
      </div>
    </div>
  );
}