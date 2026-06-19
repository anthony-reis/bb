import './ContinueCard.css';

export default function ContinueCard({ disciplineName, lessonTitle, page, pagesTotal, onContinue }) {
  const hasProgress = page > 0;
  const pct = pagesTotal > 0 ? Math.round(Math.min(page / pagesTotal, 1) * 100) : null;

  return (
    <div className="continue-card">
      <div className="continue-card-info">
        <span className="continue-card-eyebrow">Continue de onde parou</span>
        <span className="continue-card-title">{disciplineName} — {lessonTitle}</span>
        <span className="continue-card-meta">
          {hasProgress
            ? `Página ${page}${pagesTotal > 0 ? ` de ${pagesTotal}` : ''}${pct !== null ? ` · ${pct}%` : ''}`
            : 'Iniciar leitura'}
        </span>
        {pct !== null && (
          <div className="continue-card-bar">
            <div className="continue-card-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
      <button className="continue-card-btn" onClick={onContinue} disabled={!onContinue}>
        {hasProgress ? 'Continuar →' : 'Iniciar →'}
      </button>
    </div>
  );
}
