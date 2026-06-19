const DAY_NAMES = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const CATEGORY_STYLE = {
  trabalho:   { bg: '#e8e5dc', text: '#6b685e' },
  refeicao:   { bg: '#fdf0dd', text: '#9a6a1f' },
  transporte: { bg: '#e8edf5', text: '#4a6a9a' },
  dormir:     { bg: '#eeedf5', text: '#6a6a9a' },
  livre:      { bg: '#e8f5ee', text: '#2f7d5b' },
  afazeres:   { bg: '#f5e8ee', text: '#9a4a6a' },
};

// Readable distinct colors for study slots (light bg + dark text)
const DISC_COLORS = [
  { bg: '#d4ede2', text: '#1a5c3a' },
  { bg: '#fde8d4', text: '#7a3a10' },
  { bg: '#d4e4f5', text: '#1a3a6a' },
  { bg: '#eed4f0', text: '#6a1a7a' },
  { bg: '#f5f0d4', text: '#6a5a10' },
  { bg: '#d4f0f0', text: '#1a5a5a' },
  { bg: '#e0d4f5', text: '#3a1a7a' },
  { bg: '#f5d4d4', text: '#7a1a1a' },
  { bg: '#d4f5d4', text: '#1a5a1a' },
  { bg: '#f5e8d4', text: '#7a4a10' },
  { bg: '#d4d4f5', text: '#1a1a7a' },
  { bg: '#eef5d4', text: '#4a5a10' },
];

function fmt(time) {
  if (!time) return '';
  return String(time).slice(0, 5);
}

export default function AgendaCalendar({ schedule, cycleEntries, disciplines, profile }) {
  if (!schedule || schedule.length === 0) {
    return (
      <div className="agenda-calendar card">
        <h3>Agenda semanal</h3>
        <p className="agenda-empty-msg">Nenhuma agenda configurada.</p>
      </div>
    );
  }

  const activeEntries = [...cycleEntries]
    .filter(e => e.active !== false)
    .sort((a, b) => a.cycle_order - b.cycle_order);

  const discMap = Object.fromEntries(disciplines.map(d => [d.id, d]));

  const studySlots = schedule
    .filter(s => s.category === 'estudar')
    .sort((a, b) =>
      a.day_of_week !== b.day_of_week
        ? a.day_of_week - b.day_of_week
        : String(a.hour_start).localeCompare(String(b.hour_start))
    );

  const startPos = (profile?.current_cycle_position ?? 0) % (activeEntries.length || 1);
  const slotDiscMap = new Map();
  studySlots.forEach((slot, i) => {
    if (activeEntries.length === 0) return;
    const cycleIdx = (startPos + i) % activeEntries.length;
    const entry = activeEntries[cycleIdx];
    const disc = discMap[entry?.discipline_id];
    slotDiscMap.set(slot.id, { disc, colorIdx: cycleIdx, hours: entry?.hours });
  });

  const allTimes = [...new Set(schedule.map(s => `${s.hour_start}|${s.hour_end}`))].sort();

  const byDay = {};
  for (let d = 0; d < 7; d++) byDay[d] = {};
  schedule.forEach(s => {
    byDay[s.day_of_week][`${s.hour_start}|${s.hour_end}`] = s;
  });

  return (
    <div className="agenda-calendar card">
      <div className="agenda-header">
        <div>
          <h3>Agenda semanal</h3>
          <p className="agenda-sub">Como o ciclo se distribui nos seus horários de estudo</p>
        </div>
      </div>

      <div className="agenda-scroll">
        <div className="agenda-grid" style={{ gridTemplateColumns: `52px repeat(7, 1fr)` }}>
          <div />
          {DAY_NAMES.map(d => (
            <div key={d} className="agenda-day-header">{d}</div>
          ))}

          {allTimes.map(timeKey => {
            const [start] = timeKey.split('|');
            return [
              <div key={`t-${timeKey}`} className="agenda-time">{fmt(start)}</div>,
              ...Array.from({ length: 7 }, (_, day) => {
                const slot = byDay[day][timeKey];
                if (!slot) return <div key={`${day}-${timeKey}`} className="agenda-cell agenda-cell--empty" />;

                const isStudy = slot.category === 'estudar';
                const proj = isStudy ? slotDiscMap.get(slot.id) : null;

                if (isStudy && proj?.disc) {
                  const color = DISC_COLORS[proj.colorIdx % DISC_COLORS.length];
                  return (
                    <div
                      key={`${day}-${timeKey}`}
                      className="agenda-cell agenda-cell--study"
                      style={{ background: color.bg, color: color.text }}
                      title={`${proj.disc.name} (${proj.hours}h)`}
                    >
                      <span className="agenda-cell-abbr">{proj.disc.abbreviation}</span>
                    </div>
                  );
                }

                const catStyle = CATEGORY_STYLE[slot.category] ?? { bg: '#f0ede6', text: '#8a877d' };
                return (
                  <div
                    key={`${day}-${timeKey}`}
                    className="agenda-cell agenda-cell--other"
                    style={{ background: catStyle.bg, color: catStyle.text }}
                    title={slot.activity}
                  >
                    <span className="agenda-cell-label">{slot.activity}</span>
                  </div>
                );
              }),
            ];
          })}
        </div>
      </div>

      {activeEntries.length > 0 && (
        <div className="agenda-legend">
          {activeEntries.map((entry, i) => {
            const disc = discMap[entry.discipline_id];
            if (!disc) return null;
            const color = DISC_COLORS[i % DISC_COLORS.length];
            return (
              <span key={entry.discipline_id} className="agenda-legend-item">
                <span className="agenda-legend-dot" style={{ background: color.bg, border: `2px solid ${color.text}` }} />
                <span style={{ color: '#4a473f' }}>{disc.abbreviation}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
