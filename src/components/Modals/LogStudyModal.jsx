import { useState, useEffect } from 'react';
import './Modals.css';

export default function LogStudyModal({ 
  disciplines, 
  onClose, 
  onSaveSession, 
  onSaveQuestions,
  onSavePages,
  onConcluirLesson,
  defaultDiscId,
  defaultLessonId,
  defaultType 
}) {
  const [discId, setDiscId] = useState(defaultDiscId || disciplines[0]?.id || '');
  const [type, setType] = useState(defaultType || 'pdf');
  
  // Common
  const [duration, setDuration] = useState(60);

  // PDF / Video fields
  const [lessonId, setLessonId] = useState(defaultLessonId || '');
  const [page, setPage] = useState('');
  
  // Questoes fields
  const [topicId, setTopicId] = useState('');
  const [totalQ, setTotalQ] = useState('');
  const [percentQ, setPercentQ] = useState(''); // porcentagem de acertos

  // Video fields
  const [videoName, setVideoName] = useState('');

  const selectedDisc = disciplines.find(d => String(d.id) === String(discId));
  const lessons = selectedDisc?.lessons || [];
  const topics = selectedDisc?.questionTopics || [];

  const selectedLesson = lessons.find(l => String(l.id) === String(lessonId));

  // Initialize page if lesson selected
  useEffect(() => {
    if (selectedLesson && type === 'pdf') {
      setPage(selectedLesson.pages_read || 0);
    }
  }, [selectedLesson, type]);

  // Handle changes when discipline changes
  useEffect(() => {
    if (discId !== defaultDiscId) {
      setLessonId('');
      setTopicId('');
    }
  }, [discId, defaultDiscId]);

  const handleSave = async () => {
    if (type === 'questoes') {
      const correct = Math.round((Number(totalQ) * Number(percentQ)) / 100) || 0;
      await onSaveQuestions(topicId || null, discId, Number(totalQ), correct);
    } else if (type === 'pdf') {
      await onSaveSession(discId, lessonId || null, Number(duration), 'pdf');
      if (lessonId && page !== '') {
        await onSavePages(lessonId, Number(page));
      }
    } else if (type === 'video') {
      const activityStr = videoName ? `video - ${videoName}` : 'video';
      await onSaveSession(discId, lessonId || null, Number(duration), activityStr);
    } else if (type === 'revisao') {
      await onSaveSession(discId, lessonId || null, Number(duration), 'revisao');
    }
    onClose();
  };

  const handleConcluirPDF = async () => {
    if (type === 'pdf' && lessonId) {
      const totalPages = selectedLesson?.pages_total || Number(page);
      await onSaveSession(discId, lessonId, Number(duration), 'pdf');
      await onSavePages(lessonId, totalPages);
      await onConcluirLesson(lessonId, 'concluido');
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Registrar Estudo</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Atividade</label>
            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="pdf">PDF / Leitura</option>
              <option value="video">Videoaula</option>
              <option value="questoes">Questões</option>
              <option value="revisao">Revisão</option>
            </select>
          </div>

          <div className="form-group">
            <label>Disciplina</label>
            <select value={discId} onChange={e => setDiscId(e.target.value)}>
              {disciplines.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          
          {type === 'questoes' ? (
            <>
              <div className="form-group">
                <label>Tópico / Caderno</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <select value={topicId} onChange={e => setTopicId(e.target.value)} style={{ flex: 1 }}>
                    <option value="">-- Selecione o tópico --</option>
                    {topics.map(t => <option key={t.id} value={t.id}>{t.topic_name}</option>)}
                  </select>
                  {topicId && topics.find(t => String(t.id) === String(topicId))?.tec_link && (
                    <a 
                      href={topics.find(t => String(t.id) === String(topicId)).tec_link}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                      style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
                      title="Abrir Caderno no TEC"
                    >
                      Abrir ↗
                    </a>
                  )}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Total de Questões</label>
                  <input type="number" value={totalQ} onChange={e => setTotalQ(e.target.value)} min="1" placeholder="Ex: 20" />
                </div>
                <div className="form-group">
                  <label>% de Acertos</label>
                  <input type="number" value={percentQ} onChange={e => setPercentQ(e.target.value)} min="0" max="100" placeholder="Ex: 80" />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label>Aula / Assunto (opcional)</label>
                <select value={lessonId} onChange={e => setLessonId(e.target.value)}>
                  <option value="">-- Nenhuma / Revisão Geral --</option>
                  {lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                </select>
              </div>

              {type === 'video' && (
                <div className="form-group">
                  <label>Nome da última aula concluída</label>
                  <input type="text" value={videoName} onChange={e => setVideoName(e.target.value)} placeholder="Ex: Aula 03 - Crase" />
                </div>
              )}

              {type === 'pdf' && selectedLesson && (
                <div className="form-row" style={{ alignItems: 'flex-end' }}>
                  <div className="form-group">
                    <label>Parei na página</label>
                    <input type="number" value={page} onChange={e => setPage(e.target.value)} min="0" max={selectedLesson.pages_total || undefined} />
                  </div>
                  {selectedLesson.pages_total > 0 && (
                    <div className="form-group" style={{ maxWidth: 80 }}>
                      <label>Total</label>
                      <input type="number" value={selectedLesson.pages_total} readOnly style={{ opacity: 0.5 }} />
                    </div>
                  )}
                </div>
              )}

              <div className="form-group">
                <label>Tempo (minutos)</label>
                <input type="number" value={duration} onChange={e => setDuration(e.target.value)} min="1" />
              </div>
            </>
          )}

        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          
          {type === 'pdf' && selectedLesson ? (
             <>
               <button className="btn btn-outline" onClick={handleSave}>Salvar página (+{duration * 2} XP)</button>
               <button className="btn btn-primary" onClick={handleConcluirPDF}>Concluir PDF ✓</button>
             </>
          ) : (
             <button 
               className="btn btn-primary" 
               onClick={handleSave}
               disabled={type === 'questoes' && (!totalQ || !percentQ)}
             >
               Salvar (+{type === 'questoes' ? (totalQ ? totalQ * 10 : 0) : duration * 2} XP)
             </button>
          )}
        </div>
      </div>
    </div>
  );
}
