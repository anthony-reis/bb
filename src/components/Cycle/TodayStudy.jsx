export default function TodayStudy({ cycleInfo }) {
  const current = cycleInfo?.queue[0];
  const disc = current?.discipline;

  return (
    <div className="card today-study">
      <p className="today-study-eyebrow">Próximo no ciclo</p>
      <p className="today-study-name">{disc?.name ?? '—'}</p>
      {current && (
        <p className="today-study-meta">
          {current.hours}h · posição {cycleInfo.position + 1} de {cycleInfo.queue.length + '…'}
        </p>
      )}
    </div>
  );
}
