import fs from 'fs';
import path from 'path';

const files = {
  'src/components/Modals/LogStudyModal.jsx': `import { useState } from 'react';
import './Modals.css';

export default function LogStudyModal({ disciplines, onClose, onSave }) {
  const [discId, setDiscId] = useState(disciplines[0]?.id || '');
  const [lessonId, setLessonId] = useState('');
  const [duration, setDuration] = useState(60);
  const [type, setType] = useState('pdf');

  const selectedDisc = disciplines.find(d => String(d.id) === String(discId));
  const lessons = selectedDisc?.lessons || [];

  const handleSave = async () => {
    await onSave(discId, lessonId || null, Number(duration), type);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Registrar Sessão de Estudo</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Disciplina</label>
            <select value={discId} onChange={e => setDiscId(e.target.value)}>
              {disciplines.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          
          <div className="form-group">
            <label>Aula / PDF (opcional)</label>
            <select value={lessonId} onChange={e => setLessonId(e.target.value)}>
              <option value="">-- Nenhuma / Revisão Geral --</option>
              {lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Tempo (minutos)</label>
              <input type="number" value={duration} onChange={e => setDuration(e.target.value)} min="1" />
            </div>
            <div className="form-group">
              <label>Atividade</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                <option value="pdf">PDF / Leitura</option>
                <option value="video">Videoaula</option>
                <option value="revisao">Revisão</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave}>Salvar (+{duration * 2} XP)</button>
        </div>
      </div>
    </div>
  );
}
`,

  'src/components/Modals/LogQuestionsModal.jsx': `import { useState } from 'react';
import './Modals.css';

export default function LogQuestionsModal({ disciplines, onClose, onSave }) {
  const [discId, setDiscId] = useState(disciplines[0]?.id || '');
  const [topicId, setTopicId] = useState('');
  const [total, setTotal] = useState('');
  const [correct, setCorrect] = useState('');

  const selectedDisc = disciplines.find(d => String(d.id) === String(discId));
  const topics = selectedDisc?.questionTopics || [];

  const handleSave = async () => {
    await onSave(topicId || null, discId, Number(total), Number(correct));
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Registrar Questões (TEC)</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Disciplina</label>
            <select value={discId} onChange={e => setDiscId(e.target.value)}>
              {disciplines.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          
          <div className="form-group">
            <label>Tópico / Caderno</label>
            <select value={topicId} onChange={e => setTopicId(e.target.value)}>
              <option value="">-- Selecione o tópico --</option>
              {topics.map(t => <option key={t.id} value={t.id}>{t.topic_name}</option>)}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Feitas</label>
              <input type="number" value={total} onChange={e => setTotal(e.target.value)} min="1" placeholder="Ex: 20" />
            </div>
            <div className="form-group">
              <label>Acertos</label>
              <input type="number" value={correct} onChange={e => setCorrect(e.target.value)} min="0" placeholder="Ex: 16" />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!total || !correct}>
            Salvar (+{total ? total * 10 : 0} XP)
          </button>
        </div>
      </div>
    </div>
  );
}
`,

  'src/components/Modals/Modals.css': `.modal-body { display: flex; flex-direction: column; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; flex: 1; }
.form-group label { font-size: 14px; font-weight: 600; color: var(--text-secondary); }
.form-row { display: flex; gap: 16px; }
select, input { padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); font-family: var(--font-body); font-size: 15px; color: var(--text); background: var(--card); outline: none; transition: border-color 0.2s; }
select:focus, input:focus { border-color: var(--primary); }
`
};

Object.entries(files).forEach(([filepath, content]) => {
  const fullPath = path.resolve(filepath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
});
