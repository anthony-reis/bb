import React, { useState } from 'react';

export default function DisciplineTable({ disciplines }) {
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="card" style={{ marginTop: '24px' }}>
      <h3 style={{ marginBottom: '16px' }}>Cadernos de Questões e Desempenho</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {disciplines.map(d => (
          <div key={d.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <div 
              style={{ padding: '16px', background: 'var(--card)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              onClick={() => setExpanded(expanded === d.id ? null : d.id)}
            >
              <div>
                <strong style={{ fontSize: '16px' }}>{d.name}</strong>
                <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
                  Acertos: {d.accuracy}% (Meta: {Math.round(d.accuracy_goal * 100)}%) | Questões feitas: {d.qTotal}
                </div>
              </div>
              <div>{expanded === d.id ? '▲' : '▼'}</div>
            </div>
            
            {expanded === d.id && (
              <div style={{ padding: '16px', background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
                {d.questionTopics?.length > 0 ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr>
                        <th style={{ paddingBottom: '8px', borderBottom: '1px solid var(--border)', color: 'var(--muted)', fontWeight: 600 }}>Tópico / Caderno</th>
                        <th style={{ paddingBottom: '8px', borderBottom: '1px solid var(--border)', color: 'var(--muted)', fontWeight: 600, width: '100px' }}>Link</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.questionTopics.map(t => (
                        <tr key={t.id}>
                          <td style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', color: 'var(--text)' }}>
                            {t.topic_name}
                          </td>
                          <td style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                            {t.tec_link ? (
                              <a 
                                href={t.tec_link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="btn btn-outline"
                                style={{ padding: '6px 12px', fontSize: '12px', textDecoration: 'none' }}
                                onClick={e => e.stopPropagation()}
                              >
                                Abrir ↗
                              </a>
                            ) : (
                              <span style={{ color: 'var(--muted)', fontSize: '12px' }}>Sem link</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Nenhum caderno cadastrado para esta disciplina.</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}