import { useState } from 'react';
export default function EditalAccordion({ discipline, toggleTopic }) {
  const [open, setOpen] = useState(false);
  const pct = discipline.editalTotal > 0 ? Math.round((discipline.editalCovered / discipline.editalTotal) * 100) : 0;
  return (
    <div className="card edital-accordion">
      <div className="edital-header" onClick={() => setOpen(!open)}>
        <span className="badge">{discipline.abbreviation}</span>
        <strong>{discipline.name}</strong>
        <span className="edital-pct">{pct}% ({discipline.editalCovered}/{discipline.editalTotal})</span>
      </div>
      {open && (
        <div className="edital-body">
          {discipline.editalTopics.map(t => (
            <label key={t.id} className="edital-topic">
              <input type="checkbox" checked={t.covered} onChange={(e) => toggleTopic(t.id, e.target.checked)} />
              {t.topic_name}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}